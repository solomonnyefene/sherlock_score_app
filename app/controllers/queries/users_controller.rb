module Queries
  class UsersController < Queries::QueryController
    def index
      @users = ReportingDB::ActiveUsers.all(all_params)
      @count = ReportingDB::ActiveUsers.count(query_params)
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
  end
end
