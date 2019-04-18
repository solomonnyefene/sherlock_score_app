module Insights
  module User
    class Generator < Insights::Generator
      def generate
        return "User not found" unless user.exists?
        return "User is blacklisted" if user.blacklisted?

        "User #{user.id} has tracking ID #{user.tracking_id}"
      end

      private

      def lookback_days
        lookback = @data_provider.lookback

        "#{lookback} day#{lookback > 1 ? 's' : ''}"
      end

      def user
        @data_provider
      end
    end
  end
end
