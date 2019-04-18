module Insights
  module User
    class DataProvider < Insights::DataProvider
      attr_reader :id

      def initialize(score, user_id)
        super(score)

        @id = user_id
      end

      def tracking_id
        calculations[:tracking_id]
      end

      private

      def calculations
        @calculations ||= @product.query do |query|
          query.users(
            profile_id: @score.id,
            user_id: @id,
            respect_blacklist: false,
            adoption_lookback: @score.lookback,
            include: {
              id: true,
              tracking_id: true
            }
          ).first&.symbolize_keys
        end
      end
    end
  end
end
