module Queries
  class SegmentsController < Queries::QueryController
    before_action :filter_tree, only: :preview

    def index
      @segments = product.segments.map do |segment|
        next segment.attributes.merge({ type: segment.kind, name: segment.name, filter_definition: segment.filter_definition }) if metadata?

        filter_tree = FilterTree::Filter.from_type(
          db: db,
          timezone: product.timezone,
          **segment.config
        )

        next unless filter_tree.valid?

        subjects = db.subjects_in_custom_segment(filter_tree.scope, filter_tree.to_sql)

        if filter_tree.user_segment?
          results = db.summarize_custom_user_segment(
            users: subjects,
            lookback: lookback
          )
        else
          results = db.summarize_custom_account_segment(
            accounts: subjects,
            lookback: lookback
          )
        end

        {
          id: segment.id,
          type: segment.kind,
          name: segment.name,
          filter_definition: segment.filter_definition
        }.merge(results[0] || {})
      end.compact
    end

    def show
      filter_tree = FilterTree::Filter.from_type(
        db: db,
        timezone: product.timezone,
        **segment.config
      )

      render json: { error: 'Segment has invalid filter tree.' }, status: 422 unless filter_tree.valid?

      subjects = db.subjects_in_custom_segment(filter_tree.scope, filter_tree.to_sql)

      if filter_tree.user_segment?
        @result = db.find_custom_user_segment(
          users: subjects,
          lookback: lookback,
          **all_params
        )
        @total = db.summarize_custom_user_segment(
          users: subjects,
          lookback: lookback
        ).first['count']
      else
        @result = db.find_custom_account_segment(
          accounts: subjects,
          lookback: lookback,
          **all_params
        )
        @total = db.summarize_custom_account_segment(
          accounts: subjects,
          lookback: lookback
        ).first['count']
      end
    end

    def preview
      if filter_tree.valid?
        @preview = []

        @subjects = db.subjects_in_custom_segment(filter_tree.scope, filter_tree.to_sql)
        return unless @subjects.any?

        if filter_tree.user_segment?
          @preview = db.preview_user_segment(preview_params)
        else
          @preview = db.preview_account_segment(preview_params)
        end
      else
        render_error status: 400, messages: filter_tree.errors.full_messages
      end
    end

    private

    def segment
      @segment ||= Segment.find(segment_id)
    end

    def segment_params
      Oj.load(params.require(:segment), symbol_keys: true)
    end

    def filter_tree
      @filter_tree ||= FilterTree::Filter.from_type(
        db: db,
        timezone: product.timezone,
        profile_id: params[:score_id],
        **segment_params
      )
    end

    def metadata?
      params.key?(:metadata)
    end

    def default_segment?
      params.key?(:default)
    end

    def segment_id
      params.require(:id).to_i
    end

    def all_params
      params.permit(
        :limit,
        :offset,
        :by,
        :order
      ).to_h.symbolize_keys
    end

    def count_params
      {
        score_min: (segment_id - 1).to_f / 4,
        score_max: segment_id.to_f / 4,
        lookback: lookback
      }
    end

    def preview_params
      params.permit(:limit, :offset, :order).merge(
        profile_id: params[:score_id],
        subjects: @subjects,
        lookback: lookback
      ).to_h.compact.deep_symbolize_keys
    end
  end
end
