module App
  class UsersController < KmAuthenticatedController
    DEFAULT_BY = 'score'.freeze
    DEFAULT_ORDER = 'DESC'.freeze
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_LOOKBACK = 7

    load_resource :score, parent: true
    before_action :map_active_users_segment, only: [:index, :stats, :breakdown]

    def index
      authorize! :read, @score

      with_reporting_db do |db|
        @total = db.count_users(
          segment_id: @segment_id,
          active_users: @active_users,
          profile_id: @score.id,
          lookback: @score.lookback
        )
        @sort_params = sort_params
        @user_list = db.users(
          profile_id: @score.id,
          lookback: @score.lookback,
          segment_id: @segment_id,
          active_users: @active_users,
          **@sort_params
        )
      end
    end

    def stats
      authorize! :read, @score

      with_reporting_db do |db|
        @total_users = db.count_users(
          segment_id: @segment_id,
          active_users: @active_users,
          profile_id: @score.id,
          lookback: @score.lookback
        )
        new_users_yesterday = db.count_new_users(segment_id: @segment_id)
        @total_users_yesterday = @total_users - new_users_yesterday
        @stats = db.user_stats(
          @score.id,
          @score.lookback,
          segment_id: @segment_id,
          active_users: @active_users
        )

        @default_stats = {}
        if @segment_id
          @default_total_users = db.count_users
          @default_stats = db.user_stats(@score.id, @score.lookback)
        end
      end
    end

    def segments
      authorize! :read, @score

      with_reporting_db do |db|
        segments = db.segment_user_info(@score.id)
        segments_by_id = segments.map { |segment| [segment['segment_id'], segment] }.to_h

        @segments = @score.segments.where(scope: :user).each_with_object([]) do |app_segment, memo|
          id = app_segment.id
          segment = segments_by_id[id]
          
          if app_segment.default? && app_segment.name.start_with?('✨ New')
            operands = app_segment.filter_definition['operands']
            next if !operands&.first&.[]('date_range')&.[]('preset')&.include? @score.lookback.to_s
          end

          memo.push({
            id: id,
            name: app_segment.name,
            default: app_segment.default?,
            count: segment ? segment['count'].to_i : 0,
            filter: app_segment.filter_definition
          })
        end.sort_by {|segment| segment[:id]}

        @total_users = db.count_users
        @total_active_users = db.count_users(
          active_users: true,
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
        user_segment: @segment_id,
        active_users: @active_users,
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

    def map_active_users_segment
      @segment_id = params[:segment] === '-1' ? nil : params[:segment]
      @active_users = params[:segment] === '-1'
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
