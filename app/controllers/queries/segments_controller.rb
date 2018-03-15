module Queries
  class SegmentsController < Queries::QueryController
    before_action :filter_tree, only: :preview

    def index
      default_segment_definitions = DefaultSegments.new(score.id).all
      default_segments = default_segment_definitions.map do |segment|
        next { type: 'default' }.merge(segment.attributes) if metadata?

        filter_tree = FilterTree::Filter.from_type(
          db: db,
          timezone: product.timezone,
          **segment.config
        )

        next unless filter_tree.valid?

        results = db.summarize_custom_segment(
          lookback: lookback,
          users: db.users_in_custom_segment(filter_tree.to_sql)
        )

        {
          id: segment.id,
          type: 'default',
          name: segment.name
        }.merge(results[0] || {})
      end.compact

      user_segments = product.segments.map do |segment|
        next { type: 'custom' }.merge(segment.attributes) if metadata?

        filter_tree = FilterTree::Filter.from_type(
          db: db,
          timezone: product.timezone,
          **segment.config
        )

        next unless filter_tree.valid?

        results = db.summarize_custom_segment(
          lookback: lookback,
          users: db.users_in_custom_segment(filter_tree.to_sql)
        )

        {
          id: segment.id,
          type: 'custom',
          name: segment.name
        }.merge(results[0] || {})
      end.compact

      @segments = default_segments + user_segments
    end

    def show
      filter_tree = FilterTree::Filter.from_type(
        db: db,
        timezone: product.timezone,
        **segment.config
      )

      render json: { error: 'Segment has invalid filter tree.' }, status: 422 unless filter_tree.valid?

      users = db.users_in_custom_segment(filter_tree.to_sql)
      @result = db.find_custom_segment(
        users: users,
        lookback: lookback,
        **all_params
      )
      @total = db.summarize_custom_segment(
        users: users,
        lookback: lookback
      ).first['count']
    end

    def preview
      if filter_tree.valid?
        @preview = []
        @users = db.users_in_custom_segment(filter_tree.to_sql)
        return unless @users.any?

        @preview = db.preview_segment(preview_params)
      else
        render_error status: 400, messages: filter_tree.errors.full_messages
      end
    end

    private

    def segment
      if default_segment?
        @segment ||= DefaultSegments.new(score.id).find(segment_id)
      else
        @segment ||= Segment.find(segment_id)
      end
    end

    def segment_params
      Oj.load(params.require(:segment), symbol_keys: true)
    end

    def filter_tree
      @filter_tree ||= FilterTree::Filter.from_type(
        db: db,
        timezone: product.timezone,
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
        users: @users,
        lookback: lookback
      ).to_h.compact.deep_symbolize_keys
    end
  end
end
