module App
  class UsersController < KmAuthenticatedController
    DEFAULT_BY = 'score'.freeze
    DEFAULT_ORDER = 'DESC'.freeze
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_LOOKBACK = 7

    load_resource :score, parent: true
    before_action :map_active_users_segment, only: %i[index stats]

    def index
      authorize! :read, @score

      @score.product.query do |query|
        group_id = params[:account_id]

        @user_list = query.users(
          profile_users_only: true,
          profile_id: @score.id,
          segment_id: @segment_id,
          group_id: group_id,
          respect_group_blacklist: group_id.nil?,
          active: @active_users,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            first_seen: true,
            last_seen: true,
            name: true,
            email: true,
            display_name: true
          },
          **sort_params
        ).all

        @total = query.user_summary(
          profile_users_only: true,
          profile_id: @score.id,
          segment_id: @segment_id,
          group_id: group_id,
          active: @active_users,
          include: {
            total_users: true
          }
        ).pluck_first('total_users')
      end
    end

    def stats
      authorize! :read, @score

      @score.product.query do |query|
        @summary = query.user_summary(
          profile_users_only: true,
          profile_id: @score.id,
          segment_id: @segment_id,
          active: @active_users,
          adoption_lookback: @score.lookback,
          include: {
            total_users: true,
            new_users: true,
            active_users: true,
            active_users_yesterday: true,
            avg_score: true,
            avg_score_yesterday: true,
            avg_unique_events: true,
            avg_overall_adoption_rate: true,
            avg_adoption_rate: true
          }
        ).first&.symbolize_keys

        @default_summary = if @segment_id
                             query.user_summary(
                               profile_users_only: true,
                               profile_id: @score.id,
                               adoption_lookback: @score.lookback,
                               include: {
                                 total_users: true,
                                 active_users: true,
                                 avg_score: true,
                                 avg_overall_adoption_rate: true,
                                 avg_adoption_rate: true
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
          profile_users_only: true,
          profile_id: @score.id,
          include: {
            total_users: true,
            active_users: true
          }
        ).first&.symbolize_keys
      end

      # FIXME: this query hasn't been ported yet
      ReportingDB::Connection.for_product(@score.product) do |db|
        @segments = @score.segments
          .user
          .order(:id)
          .enrich_with_reporting_db_segments(db.segment_user_info(@score.id))
      end
    end

    private

    def map_active_users_segment
      @segment_id = params[:segment] == '-1' ? nil : params[:segment]
      @active_users = params[:segment] == '-1'
    end

    def query_params
      params.permit(:limit, :offset, :order, :by).to_h.symbolize_keys
    end

    def sort_params
      @sort_params ||= {
        order_by: params[:by] || DEFAULT_BY,
        desc: (params[:order] || DEFAULT_ORDER).casecmp('desc').zero?,
        limit: params[:limit] || DEFAULT_LIMIT,
        offset: params[:offset] || DEFAULT_OFFSET
      }
    end
  end
end
