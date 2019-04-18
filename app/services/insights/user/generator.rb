module Insights
  module User
    class Generator < Insights::Generator
      def generate
        "User #{user.id} has tracking ID #{user.tracking_id}"
      end

      private

      def user
        @data_provider
      end
    end
  end
end
