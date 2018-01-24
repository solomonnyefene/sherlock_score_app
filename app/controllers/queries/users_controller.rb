module Queries
  class UsersController < Queries::QueryController
    def index
      @users = ReportingDB::ActiveUsers.top(50, query_params)
    end

    def tenure
      @users = ReportingDB::ActiveUsers.tenure(query_params)
    end

    private

    def query_params
      { lookback: lookback, product: product }
    end
  end
end
