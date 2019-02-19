module App
  class AccountsController < KmAuthenticatedController
    DEFAULT_BY = 'score'.freeze
    DEFAULT_ORDER = 'DESC'.freeze
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_LOOKBACK = 7

    load_resource :score, parent: true
    before_action :map_active_groups_segment, only: %i[index stats]

    def index
      authorize! :read, @score

      account_columns = {
        id: true,
        tracking_id: true,
        name: true,
        total_score: true,
        total_users: true,
        active_users: true,
        active_user_percentage: true,
        segments: true,
        score: true,
        score_yesterday: true,
        score_last_period: true,
        score_change: true,
        activation_rate: true
      }

      @score.product.query do |query|
        account_list = query.groups(
          profile_only: true,
          profile_id: @score.id,
          segment_id: @segment_id,
          active: @active_groups,
          include: account_columns,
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
            send_data account_list.csv(*account_columns.keys), filename: "accounts.csv"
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
        end
      end

      if @account
        @segments = @score.segments.where(id: @account[:segments].to_s.split(','))

        # FIXME: this query hasn't been ported yet
        ReportingDB::Connection.for_product(@score.product) do |db|
          @score_over_time = db.score_over_time_for_account(@score.id, group_id)
        end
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
            active_groups_yesterday: true,
            avg_score: true,
            avg_score_yesterday: true,
            avg_total_score: true,
            avg_total_score_yesterday: true,
            avg_active_users: true,
            avg_active_users_yesterday: true,
            avg_active_users_percentage: true,
            avg_active_users_percentage_yesterday: true,
            avg_adoption_rate: true,
            avg_overall_adoption_rate: true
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
                                 avg_total_score: true,
                                 avg_active_users: true,
                                 avg_active_users_percentage: true,
                                 avg_adoption_rate: true,
                                 avg_overall_adoption_rate: true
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
      end

      # FIXME: this query hasn't been ported yet
      ReportingDB::Connection.for_product(@score.product) do |db|
        @segments = @score.segments
          .account
          .order(:id)
          .enrich_with_reporting_db_segments(db.segment_account_info(@score.id))
      end
    end

    private

    def map_active_groups_segment
      @segment_id = params[:segment] === '-1' ? nil : params[:segment]
      @active_groups = params[:segment] === '-1'
    end

    def query_params
      params.permit(:limit, :offset, :order, :by).to_h.symbolize_keys
    end

    def sort_params
      @sort_params ||= begin
        base = {
          order_by: params[:by] || DEFAULT_BY,
          desc: (params[:order] || DEFAULT_ORDER).casecmp('desc').zero?,
        }

        if request.format.csv?
          base
        else
          base.merge(
            limit: params[:limit] || DEFAULT_LIMIT,
            offset: params[:offset] || DEFAULT_OFFSET
          )
        end
      end
    end
  end
end
