module App
  class AccountsController < EntityController
    before_action :map_active_groups_segment, only: %i[index stats]

    def index
      authorize! :read, @score

      mask = Array.wrap(params[:column]).map { |col| [col.to_sym, true] }.to_h

      account_columns = {
        id: true,
        tracking_id: true,
        name: true,
        total_users: mask.include?(:total_users),
        active_users: mask.include?(:active_users),
        active_user_percentage: mask.include?(:active_user_percentage),
        segments: mask.include?(:segments),
        first_seen: mask.include?(:first_seen),
        last_seen: mask.include?(:last_seen),
        score: true,
        score_change: true,
        activation_rate: mask.include?(:activation_rate),
        adoption_rate_recent: mask.include?(:adoption_rate_recent),
        adoption_rate_overall: mask.include?(:adoption_rate_overall)
      }

      @score.product.query do |query|
        account_list = query.groups(
          profile_only: true,
          profile_id: @score.id,
          segment_id: @segment_id,
          active: @active_groups,
          adoption_lookback: @score.lookback,
          include: account_columns,
          traits: params[:traits],
          **sort_params
        )

        respond_to do |format|
          format.json do
            @account_list = account_list.all

            @total = query.group_summary(
              profile_only: true,
              profile_id: @score.id,
              segment_id: @segment_id,
              active: @active_groups,
              include: {
                total_groups: true
              }
            ).pluck_first('total_groups')
          end

          format.csv do
            csv = generate_csv(
              :group,
              account_list,
              account_columns.select { |_, include| include }.keys,
              Array.wrap(params[:traits]),
              query
            )

            send_data csv, filename: "accounts.csv"
          end
        end
      end
    end

    def show
      authorize! :read, @score

      group_id = params.require(:id)

      @score.product.query do |query|
        @account = query.groups(
          profile_only: false,
          profile_id: @score.id,
          group_id: group_id,
          adoption_lookback: @score.lookback,
          respect_group_blacklist: false,
          include: {
            name: true,
            blacklisted: true,
            profile_users: true,
            active_users: true,
            first_seen: true,
            last_seen: true,
            overall_scored_events: true,
            recently_scored_events: true,
            scoring_profile_events: true,
            segments: true,
            activation_rate: true,
            activation_steps: true
          }
        ).first&.symbolize_keys

        @activation_steps = @account.to_a.select { |k, _| k.to_s.starts_with?('activation_step_') }.sort.map { |_, v| v == 1 }

        if @account
          @traits = query.traits(
            scope: :group,
            id: group_id,
            include: {
              name: true,
              value: true
            }
          ).all

          @score_over_time = query.misc.score_over_time_for_account(@score.id, group_id)

          @frequency_change = query.frequency_change(
            group_id: group_id,
            profile_id: @score.id,
            lookback: lookback
          ).first

          adoption = query.adoption_over_time(
            days_ago: lookback,
            events: @score.events,
            group_id: group_id,
            lookback: @score.lookback,
            profile_id: @score.id
          ).all
          @adoption_rate = adoption.first["adoption_rate"]
          last = adoption.last["adoption_rate"]
          @adoption_changed = last.zero? ? @adoption_rate : (@adoption_rate - last / last)
        end
      end

      if @account
        @segments = @score.segments.where(id: @account[:segments].to_s.split(','))
      else
        render_error(status: 404, messages: ['Account not found.'])
      end
    end

    def stats
      authorize! :read, @score

      @score.product.query do |query|
        @summary = query.group_summary(
          profile_only: true,
          profile_id: @score.id,
          segment_id: @segment_id,
          active: @active_groups,
          adoption_lookback: @score.lookback,
          include: {
            total_groups: true,
            active_groups: true,
            active_groups_last_period: true,
            avg_score: true,
            avg_score_last_period: true,
            avg_active_users: true,
            avg_active_users_last_period: true,
            avg_active_users_percentage: true,
            avg_active_users_percentage_last_period: true,
            avg_adoption_rate: true,
            avg_overall_adoption_rate: true,
            avg_activation_rate: true,
          }
        ).first&.symbolize_keys

        @default_summary = if @segment_id
                             query.group_summary(
                               profile_only: true,
                               profile_id: @score.id,
                               adoption_lookback: @score.lookback,
                               include: {
                                 total_groups: true,
                                 active_groups: true,
                                 avg_score: true,
                                 avg_active_users: true,
                                 avg_active_users_percentage: true,
                                 avg_adoption_rate: true,
                                 avg_overall_adoption_rate: true,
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
        @summary = query.group_summary(
          profile_only: true,
          profile_id: @score.id,
          include: {
            total_groups: true,
            active_groups: true
          }
        ).first&.symbolize_keys

        @segments = @score.segments
                          .account
                          .order(:id)
                          .enrich_with_reporting_db_segments(query.misc.segment_account_info(@score.id))
      end
    end

    private

    def map_active_groups_segment
      @segment_id = params[:segment] === '-1' ? nil : params[:segment]
      @active_groups = params[:segment] === '-1'
    end

    def lookback
      params[:lookback]&.to_i || @score.lookback
    end
    helper_method :lookback
  end
end
