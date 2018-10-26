module App
  DEFAULT_BY = 'score'.freeze
  DEFAULT_ORDER = 'DESC'.freeze
  DEFAULT_LIMIT = 50
  DEFAULT_OFFSET = 0

  class AccountsController < KmAuthenticatedController
    load_resource :score, parent: true

    def index
      authorize! :read, @score

      subscription = @score.product.account.subscription
      if !subscription.in_good_standing? || subscription.watson?
        render_error status: 401, messages: ['Unauthorized'] and return
      end

      with_reporting_db do |db|
        @total = db.count_groups(@score.id)
        @sort_params = sort_params
        @account_list = db.groups(
          profile_id: @score.id,
          display_trait: @score.product.display_trait,
          trait_scope: @score.product.display_trait_scope,
          lookback: @score.lookback,
          **@sort_params
        )
      end
    end

    def stats
      authorize! :read, @score

      subscription = @score.product.account.subscription
      if !subscription.in_good_standing? || subscription.watson?
        render_error status: 401, messages: ['Unauthorized'] and return
      end

      with_reporting_db do |db|
        @total = db.count_groups(@score.id)
        @stats = db.group_stats(@score.id, @score.lookback)
      end
    end

    private

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end

    def query_params
      params.permit(:limit, :offset, :order, :by).to_h.symbolize_keys
    end

    def sort_params
      {
        by: params[:by] || DEFAULT_BY,
        order: params[:order] || DEFAULT_ORDER,
        limit: params[:limit] || DEFAULT_LIMIT,
        offset: params[:offset] || DEFAULT_OFFSET
      }
    end
  end
end
