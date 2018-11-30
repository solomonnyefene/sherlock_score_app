module App
  class AccountsController < KmAuthenticatedController
    DEFAULT_BY = 'score'.freeze
    DEFAULT_ORDER = 'DESC'.freeze
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_LOOKBACK = 7

    load_resource :score, parent: true
    before_action :map_active_groups_segment, only: [:index, :stats, :breakdown]

    def index
      authorize! :read, @score

      with_reporting_db do |db|
        @total = db.count_groups(
          segment_id: @segment_id,
          active_groups: @active_groups,
          profile_id: @score.id,
          lookback: @score.lookback
        )
        @sort_params = sort_params
        @account_list = db.groups(
          profile_id: @score.id,
          display_trait: @score.product.display_trait,
          trait_scope: @score.product.display_trait_scope,
          lookback: @score.lookback,
          segment_id: @segment_id,
          active_groups: @active_groups,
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
        @total_active_people_count = db.count_active_users_for_group(
          group_id,
          @score.id,
          lookback: @score.lookback
        )
        @first_seen = db.group_first_seen(group_id)
        @last_seen = db.group_last_seen(group_id, @score.id)
        @traits = db.traits_for_group(group_id)
        @segments = @score.segments.where(
          id: db.segment_ids_by_group(group_id, @score.id)
        )
        @score_over_time = db.score_over_time_for_account(
          @score.id,
          group_id,
          lookback: @score.lookback
        )
      end
    end

    def stats
      authorize! :read, @score

      with_reporting_db do |db|
        @total_accounts = db.count_groups(
          segment_id: @segment_id,
          active_groups: @active_groups,
          profile_id: @score.id,
          lookback: @score.lookback
        )
        @stats = db.group_stats(
          @score.id,
          @score.lookback,
          segment_id: @segment_id,
          active_groups: @active_groups
        )

        @default_stats = {}
        if @segment_id
          @default_total_accounts = db.count_groups
          @default_stats = db.group_stats(@score.id, @score.lookback)
        end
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

          if app_segment
            {
              id: id,
              name: app_segment.name,
              status: app_segment.status,
              default: app_segment.default?,
              count: segment['count'].to_i,
              filter: app_segment.filter_definition
            }
          end
        }.compact

        @total_groups = db.count_groups
        @total_active_groups = db.count_groups(
          active_groups: true,
          profile_id: @score.id,
          lookback: @score.lookback
        )
      end
    end

    def breakdown
      authorize! :read, @score

      @sort_params = sort_params(default_by: 'total_score')
      @lookback = params[:lookback] || DEFAULT_LOOKBACK
      breakdown_params = {
        profile_id: @score.id,
        score_lookback: @score.lookback,
        event_lookback: @lookback,
        group_segment: @segment_id,
        **@sort_params
      }

      with_reporting_db do |db|
        @total = db.events_by_type(
          :all,
          count: true,
          **breakdown_params
        ).first.values.first.to_i
        @events = db.events_by_type(:all, **breakdown_params)
      end
    end

    private

    def map_active_groups_segment
      @segment_id = params[:segment] === '-1' ? nil : params[:segment]
      @active_groups = params[:segment] === '-1'
    end

    def with_reporting_db(&_block)
      product = @score.product
      db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

      begin
        yield db
      ensure
        db.close
      end
    end

    def query_params
      params.permit(:limit, :offset, :order, :by).to_h.symbolize_keys
    end

    def sort_params(default_by: DEFAULT_BY)
      {
        by: params[:by] || default_by,
        order: params[:order] || DEFAULT_ORDER,
        limit: params[:limit] || DEFAULT_LIMIT,
        offset: params[:offset] || DEFAULT_OFFSET
      }
    end
  end
end
