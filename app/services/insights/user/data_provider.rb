module Insights
  module User
    class DataProvider < Insights::DataProvider
      def initialize(score, user_id)
        super(score)

        @user_id = user_id
      end
    end
  end
end
