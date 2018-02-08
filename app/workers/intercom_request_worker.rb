class IntercomRequestWorker

      include Sidekiq::Worker
      include Sidekiq::Throttled::Worker

      sidekiq_throttle({
        # Per https://developers.intercom.com/reference#rate-limiting
        :threshold => { :limit => 80, :period => 10.seconds }
      })

      attr_reader :connection_id, :api

      def perform(connection_id, user)
        @connection_id = connection_id
        @api = Providers::Intercom.new(connection.credentials['access_token'])

        api.update_user user
      end

      private

      def connection
        @connection ||= Connection.find(connection_id)
      end
    end
