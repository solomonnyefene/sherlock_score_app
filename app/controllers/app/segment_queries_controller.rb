module App
  class SegmentQueriesController < KmAuthenticatedController
    load_resource :score, parent: true
    load_resource class: 'Segment'

    def index
      authorize! :read, @score

      ReportingDB::Connection.for_product(@score.product) do |db|
        @segments = db.segment_subject_summary(**query_params)
      end
    end

    def show
      authorize! :read, @score

      ReportingDB::Connection.for_product(@score.product) do |db|
        @results = db.segment_subjects(**show_params)
        @total = db.count_segment_subjects(**show_params)
      end
    end

    private

    def show_params
      query_params.merge(
        scope: segment.scope,
        segment_id: segment.id,
      )
    end

    def sort_params
      params.permit(:limit, :offset, :by, :order, :scope).to_h.symbolize_keys
    end

    def query_params
      sort_params.merge(
        profile_id: @score.id,
        lookback: @score.lookback_in_days,
        display_trait: @score.product.display_trait,
        trait_scope: @score.product.display_trait_scope,
      )
    end

    def segment
      @segment_query
    end
  end
end
