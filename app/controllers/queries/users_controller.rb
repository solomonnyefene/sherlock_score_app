module Queries
  class UsersController < Queries::QueryController
    def index
      @users = ::ReportingDB::ActiveUsers.top(50, lookback: lookback)
    end

    def tenure
      @users = ::ReportingDB::ActiveUsers.tenure(lookback: lookback)
    end

    private

    def lookback
      @score.lookback_in_days
    end
  end
end
