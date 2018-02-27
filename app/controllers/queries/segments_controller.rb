module Queries
  class SegmentsController < Queries::QueryController
    before_action :filter_tree, only: :preview

    DEFAULT_SEGMENT_NAMES = [
      'Least Engaged',
      'Passive',
      'Engaged',
      'Most Engaged'
  ].freeze

    def index
      default_segments = db.segments(lookback: lookback, **all_params).map { |s| { type: 'default' }.merge(s) }
      user_segments = product.segments.map do |segment|
        filter_tree = FilterTree::Filter.from_type(
          db: db,
          lookback: lookback,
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
      @segment, @total, @name, @filter = default_segment? ? show_default_segment : show_custom_segment
    end

    def preview
      if filter_tree.valid?
        @preview = []
        puts filter_tree.to_sql
        @users = db.users_in_custom_segment(filter_tree.to_sql)
        return unless @users.any?

        @preview = db.preview_segment(preview_params)
      else
        render_error status: 400, messages: filter_tree.errors.full_messages
      end
    end

    private

    def show_default_segment
      segment = db.find_default_segment(segment_id, **all_params)
      total = db.count_active_users_between(count_params)

      [segment, total, DEFAULT_SEGMENT_NAMES[segment_id - 1], nil]
    end

    def show_custom_segment
      custom_segment = Segment.find(segment_id)
      filter_tree = FilterTree::Filter.from_type(
        db: db,
        lookback: lookback,
        timezone: product.timezone,
        **custom_segment.config
      )

      render json: { error: 'Segment has invalid filter tree.' }, status: 422 unless filter_tree.valid?

      users = db.users_in_custom_segment(filter_tree.to_sql)
      segment = db.find_custom_segment(
        users: users,
        lookback: lookback,
        **all_params
      )
      total = db.summarize_custom_segment(
        users: users,
        lookback: lookback
      ).first['count']

      [segment, total, custom_segment.name, custom_segment.config]
    end

    def segment_params
      Oj.load(params.require(:segment), symbol_keys: true)
    end

    def filter_tree
      @filter_tree ||= FilterTree::Filter.from_type(
        db: db,
        lookback: lookback,
        timezone: product.timezone,
        **segment_params
      )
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
