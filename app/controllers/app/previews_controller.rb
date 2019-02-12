module App
  class PreviewsController < KmAuthenticatedController
    load_resource :score, parent: true

    DEFAULT_LIMIT = 50

    def index
      authorize! :read, @score

      if filter_tree.valid?
        @preview = @score.product.query do |query|
                     if filter_tree.user_segment?
                       query.users(
                         include: {
                           id: true,
                           tracking_id: true,
                           score: true,
                           score_yesterday: true,
                           score_last_period: true,
                           score_change: true,
                           name: true,
                           email: true,
                           display_name: true
                         },
                         **preview_params
                       ).all
                     else
                       query.groups(
                         include: {
                           id: true,
                           name: true,
                           score: true,
                           score_yesterday: true,
                           score_last_period: true,
                           score_change: true
                         },
                         **preview_params
                       ).all
                     end
        end
      else
        render_error status: 400, messages: @filter_tree.errors.full_messages
      end
    end

    private

    def score
      @score
    end

    def product
      @product ||= @score.product
    end

    def segment_params
      Oj.load(params.require(:segment), symbol_keys: true)
    end

    def filter_tree
      @filter_tree ||= FilterTree::Filter.from_type(
        timezone: product.timezone,
        profile_id: score.id,
        **segment_params
      )
    end

    def preview_params
      {
        profile_only: false,
        profile_id: score.id,
        semijoin: filter_tree.sql,
        semijoin_args: filter_tree.args,
        order_by: 'score',
        desc: true,
        limit: params[:limit] || DEFAULT_LIMIT
      }
    end
  end
end
