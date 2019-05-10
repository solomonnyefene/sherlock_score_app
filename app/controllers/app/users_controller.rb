module App
  class UsersController < EntityController
    before_action :map_active_users_segment, only: %i[index stats]

    def index
      authorize! :read, @score

      group_id = params[:account_id]

      mask = Array.wrap(params[:column]).map { |col| [col.to_sym, true] }.to_h

      user_columns = {
        id: true,
        tracking_id: true,
        name: true,
        email: true,
        display_name: true,
        display_name_with_group: mask.include?(:display_name_with_group),
        score: true,
        score_change: true,
        group_name: mask.include?(:group_name),
        group_id: mask.include?(:group_name), # not a typo; this is so we can turn the name into a link
        first_seen: mask.include?(:first_seen),
        last_seen: mask.include?(:last_seen),
        adoption_rate_recent: mask.include?(:adoption_rate_recent),
        adoption_rate_overall: mask.include?(:adoption_rate_overall),
        activation_rate: mask.include?(:activation_rate)
      }

      @score.product.query do |query|
        user_list = query.users(
          profile_only: true,
          profile_id: @score.id,
          segment_id: @segment_id,
          group_id: group_id,
          respect_group_blacklist: group_id.nil?,
          active: @active_users,
          adoption_lookback: @score.lookback,
          include: user_columns,
          traits: params[:traits],
          **sort_params
        )

        respond_to do |format|
          format.json do
            @user_list = user_list.all

            @total = query.user_summary(
              profile_only: true,
              profile_id: @score.id,
              segment_id: @segment_id,
              group_id: group_id,
              active: @active_users,
              include: {
                total_users: true
              }
            ).pluck_first('total_users')
          end

          format.csv do
            csv = generate_csv(
              :user,
              user_list,
              user_columns.select { |_, include| include }.keys,
              Array.wrap(params[:traits]),
              query
            )

            send_data csv, filename: "users.csv"
          end
        end
      end
    end

    def show
      authorize! :read, @score

      user_id = params.require(:id)

      @score.product.query do |query|
        @user = query.users(
          profile_only: false,
          profile_id: @score.id,
          user_id: user_id,
          respect_blacklist: false,
          adoption_lookback: @score.lookback,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_change: true,
            email: true,
            first_seen: true,
            last_seen: true,
            overall_scored_events: true,
            recently_scored_events: true,
            scoring_profile_events: true,
            group_id: true,
            blacklisted: true,
            segments: true,
            activation_rate: true,
            activation_steps: true
          }
        ).first&.symbolize_keys

        @activation_steps = @user.to_a.select { |k, _| k.to_s.starts_with?('activation_step_') }.sort.map { |_, v| v == 1 }

        if @user
          @user_group_name = query.groups(
            profile_only: false,
            group_id: @user[:group_id],
            respect_blacklist: false,
            include: { name: true }
          ).pluck_first('name')

          @traits = query.traits(
            scope: :user,
            id: user_id,
            include: {
              name: true,
              value: true
            }
          ).all

          @score_over_time = query.misc.score_over_time_for_user(@score.id, user_id)
        end
      end

      if @user
        @segments = @score.segments.where(id: @user[:segments].to_s.split(','))
      else
        render_error(status: 404, messages: ['User not found.'])
      end
    end

    def stats
      authorize! :read, @score

      @score.product.query do |query|
        @summary = query.user_summary(
          profile_only: true,
          profile_id: @score.id,
          segment_id: @segment_id,
          active: @active_users,
          adoption_lookback: @score.lookback,
          include: {
            total_users: true,
            active_users: true,
            active_users_last_period: true,
            avg_score: true,
            avg_score_last_period: true,
            avg_unique_events: true,
            avg_overall_adoption_rate: true,
            avg_adoption_rate: true,
            avg_activation_rate: true,
          }
        ).first&.symbolize_keys

        @default_summary = if @segment_id
                             query.user_summary(
                               profile_only: true,
                               profile_id: @score.id,
                               adoption_lookback: @score.lookback,
                               include: {
                                 total_users: true,
                                 active_users: true,
                                 avg_score: true,
                                 avg_overall_adoption_rate: true,
                                 avg_adoption_rate: true,
                                 avg_activation_rate: true,
                               }
                             ).first&.symbolize_keys
                           else
                             @default_summary = {}
                           end
      end
    end

    def segments
      authorize! :read, @score

      @score.product.query do |query|
        @summary = query.user_summary(
          profile_only: true,
          profile_id: @score.id,
          include: {
            total_users: true,
            active_users: true
          }
        ).first&.symbolize_keys

        @segments = @score.segments
          .user
          .order(:id)
          .enrich_with_reporting_db_segments(query.misc.segment_user_info(@score.id))
      end
    end

    def insights
      authorize! :read, @score

      user_id = params.require(:id)
      data_provider = Insights::User::DataProvider.new(@score, user_id)
      insights_generator = Insights::User::Generator.new(data_provider)

      render json: { insights: insights_generator.generate }
    end

    private

    def map_active_users_segment
      @segment_id = params[:segment] == '-1' ? nil : params[:segment]
      @active_users = params[:segment] == '-1'
    end
  end
end
