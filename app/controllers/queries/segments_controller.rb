module Queries
  class SegmentsController < Queries::QueryController
    before_action :filter_tree, only: :preview

    def preview
      if filter_tree.valid?
        @preview = []

        @subjects = db.subjects_in_segment(filter_tree.scope, filter_tree.to_sql)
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

    def preview_params
      params.permit(:limit, :offset, :order).merge(
        profile_id: params[:score_id].to_i,
        subjects: @subjects,
        lookback: lookback,
        display_trait: @score.product.display_trait,
        trait_scope: @score.product.display_trait_scope
      ).to_h.compact.deep_symbolize_keys
    end
  end
end
