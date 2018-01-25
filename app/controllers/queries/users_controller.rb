module Queries
  class UsersController < Queries::QueryController
    def index
      @users = ReportingDB::ActiveUsers.all(all_params)
      @count = ReportingDB::ActiveUsers.count(query_params)
    end

    def show
      @traits = ReportingDB::User.traits(user_id, product: product)
      @breakdown = ReportingDB::User.event_breakdown(user_id, query_params)
      @over_time = ReportingDB::User.score_over_time(user_id, query_params)
    end

    def tenure
      @users = ReportingDB::ActiveUsers.tenure(query_params)
    end

    private

    def all_params
      params.permit(:order, :by).merge(query_params).to_h.symbolize_keys
    end

    def query_params
      @query_params ||= { lookback: lookback, product: product }
    end

    def user_id
      @user_id ||= params.require(:id)
    end
  end
end
