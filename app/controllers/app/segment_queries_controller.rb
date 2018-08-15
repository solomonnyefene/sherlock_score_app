module App
  class SegmentQueriesController < KmAuthenticatedController
    load_resource :score, parent: true
    load_resource class: 'Segment'

    def index
      authorize! :read, @score

      with_reporting_db do |db|
        @segments = db.segments(**query_params)
      end
    end

    def show
      authorize! :read, @score

      with_reporting_db do |db|
        segment = @segment_query
        filter_tree = FilterTree::Filter.from_type(
          db: db,
          timezone: @score.product.timezone,
          profile_id: @score.id,
          **segment.config
        )

        @results = db.subjects_in_segment(segment.scope, filter_tree.to_sql)
      end
    end

    private

    def query_params
      {
        profile_id: @score.id,
        lookback: @score.lookback_in_days,
        scope: params.require(:scope),
        ids: scoped_ids
      }
    end

    def scoped_ids
      case params.require(:scope).to_sym
      when :user
        @score.segments.user.pluck(:id)
      when :account
        @score.segments.account.pluck(:id)
      else
        []
      end
    end

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end
  end
end
