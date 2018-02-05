module Queries
  class UsersController < Queries::QueryController
    def index
      @users = db.active_users(all_params)
      @count = db.count_active_users(query_params)
    end

    def show

      # We have to flush results after each query so the client can
      # send a new one. per: https://github.com/brianmario/mysql2/issues/307#issuecomment-33438621
      @traits = db.traits_for_user(user_id)
      db.connection.abandon_results!
      @breakdown = db.event_breakdown_for_user(user_id, query_params)
      db.connection.abandon_results!
      @over_time = db.score_over_time_for_user(user_id, query_params)
      db.connection.abandon_results!
      @last_export = db.updated_at
    end

    def tenure
      @users = db.active_users_tenure(all_params)
    end

    private

    def all_params
      params.permit(:limit, :order, :by).merge(query_params).to_h.symbolize_keys
    end

    def query_params
      @query_params ||= { lookback: lookback }
    end

    def user_id
      @user_id ||= params.require(:id)
    end
  end
end
