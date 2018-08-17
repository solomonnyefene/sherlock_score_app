module App
  class SegmentQueriesController < KmAuthenticatedController
    load_resource :score, parent: true
    load_resource class: 'Segment'

    def index
      authorize! :read, @score

      with_reporting_db do |db|
        @segments = scoped_segments.map do |segment|
          db.segment_subject_summary(
            scope: segment.scope,
            segment_id: segment.id,
            **query_params
          )
        end
      end
    end

    def show
      authorize! :read, @score

      with_reporting_db do |db|
        @results = db.segment_subjects(**subject_params)
        @total = db.count_segment_subjects(**count_params)
      end
    end

    private

    def subject_params
      params.permit(:limit, :offset, :by, :order).to_h.symbolize_keys
        .merge(query_params)
        .merge(scope: segment.scope, segment_id: segment.id)
    end

    def count_params
      {
        scope: segment.scope,
        segment_id: segment.id,
        profile_id: @score.id
      }
    end

    def query_params
      {
        profile_id: @score.id,
        lookback: @score.lookback_in_days
      }
    end

    def segment
      @segment_query
    end

    def scoped_segments
      case params.require(:scope).to_sym
      when :user
        @score.segments.user
      when :account
        @score.segments.account
      else
        @score.segments
      end
    end

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end
  end
end
