module App
  class AccountsController < KmAuthenticatedController
    DEFAULT_BY = 'score'.freeze
    DEFAULT_ORDER = 'DESC'.freeze
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0

    load_resource :score, parent: true

    def index
      authorize! :read, @score

      segment_id = params[:segment].to_i

      with_reporting_db do |db|
        @total = db.total_accounts(segment_id: segment_id)
        @sort_params = sort_params
        @account_list = db.groups(
          profile_id: @score.id,
          display_trait: @score.product.display_trait,
          trait_scope: @score.product.display_trait_scope,
          lookback: @score.lookback,
          segment_id: segment_id,
          **@sort_params
        )
      end
    end

    def show
      authorize! :read, @score

      product = @score.product

      with_reporting_db do |db|
        group_id = params.require(:id)

        @name = db.group_name(
          group_id: group_id,
          display_trait: product.display_trait,
          trait_scope: product.display_trait_scope,
        )
        @excluded = db.group_blacklisted?(group_id, @score.id).present?
        @total_people_count = db.count_total_users_for_group(group_id, @score.id)
        @total_active_people_count = db.count_active_users_for_group(group_id, @score.id, lookback: @score.lookback)
        @first_seen_date = db.group_first_seen_date(group_id)
        @last_seen = db.group_last_seen(group_id, @score.id)
        @traits = db.traits_for_group(group_id)
        @segments = @score.segments.where(id: db.segment_ids_by_group(group_id, @score.id))
        @score_over_time = db.score_over_time_for_account(
          @score.id,
          group_id,
          lookback: @score.lookback
        )
      end
    end

    def stats
      authorize! :read, @score

      segment_id = params[:segment].to_i

      with_reporting_db do |db|
        @stats = db.group_stats(@score.id, @score.lookback, segment_id)
        @total_accounts = segment_id == 0 ? db.total_accounts() : @stats['total_groups']
      end
    end

    def segments
      authorize! :read, @score

      with_reporting_db do |db|
        segments = db.segment_account_info(@score.id)
        segment_ids = segments.map { |segment| segment['segment_id'] }
        app_segments = @score.segments.where(id: segment_ids)

        @segments = segments.map { |segment|
          id = segment['segment_id']
          app_segment = app_segments.find_by(id: id)

          {
            id: id,
            name: app_segment.name,
            default: app_segment.default?,
            count: segment['count'].to_i,
            filter: app_segment.filter_definition
          }
        }

        @total_accounts = db.total_accounts()
      end
    end

    private

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end

    def query_params
      params.permit(:limit, :offset, :order, :by).to_h.symbolize_keys
    end

    def sort_params
      {
        by: params[:by] || DEFAULT_BY,
        order: params[:order] || DEFAULT_ORDER,
        limit: params[:limit] || DEFAULT_LIMIT,
        offset: params[:offset] || DEFAULT_OFFSET
      }
    end
  end
end
