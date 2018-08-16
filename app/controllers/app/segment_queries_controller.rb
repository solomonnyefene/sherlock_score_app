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
        @results = db.segment_subjects(**show_params)
        @total = @results.count # need a count query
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

    def show_params
      {
        scope: segment.scope,
        profile_id: @score.id,
        segment_id: segment.id,
        lookback: @score.lookback_in_days,
        limit: 10,
        offset: 0,
        by: 'score',
        order: 'desc'
      }
    end

    def segment
      @segment_query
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
