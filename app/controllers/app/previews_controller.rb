module App
  class PreviewsController < KmAuthenticatedController
    load_resource :score, parent: true

    DEFAULT_LIMIT = 50

    def index
      authorize! :read, @score

      # FIXME: filters haven't been decoupled from the reporting DB layer yet
      ReportingDB::Connection.for_product(product)  do |db|
        filter_tree = FilterTree::Filter.from_type(db: db, timezone: product.timezone, **filter_tree_params)
        @filter_sql = filter_tree.to_sql
        @user_segment = filter_tree.user_segment?
        @valid_filter = filter_tree.valid?
      end

      if @valid_filter
        @score.product.query do |query|
          @preview = if @user_segment
                       query.users(
                         profile_users_only: false,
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
                         profile_groups_only: false,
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

    def filter_tree_params
      {
        timezone: product.timezone,
        profile_id: score.id,
        **segment_params
      }
    end

    def preview_params
      {
        profile_id: score.id,
        semijoin: @filter_sql,
        order_by: 'score',
        desc: true,
        limit: params[:limit] || DEFAULT_LIMIT
      }
    end
  end
end
