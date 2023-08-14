# This worker updates a user's score in Intercom.  If the response from Intercom
# is a 429 (too many requests), the headers are parsed for a time when the rate
# limit will be reset, and the worker is rescheduled to try then.  Intercom will
# return the following headers with the API response:
#   - X-RateLimit-Limit: 180
#   - X-RateLimit-Remaining: 0
#   - X-RateLimit-Reset: 1396447320
module Connections
  class IntercomUserUpdateWorker
    include Sidekiq::Worker

    sidekiq_options queue: "background"

    TOO_MANY_REQUESTS = 429

    attr_reader :connection_authorization_id

    def perform(connection_authorization_id, connection_history_id,  user)
      auth = ConnectionAuthorization.find(connection_authorization_id)
      api = Providers::Intercom.new(auth.credentials["access_token"])
      connection_history = ConnectionHistory.find_by_id(connection_history_id)
      response = api.update_user(user)
      log(
        [
          'msg="Intercom Update"',
          "status=#{response.status}",
          "time=#{Time.zone.now}"
        ].join(" "),
        :info
      )

      if response.status == TOO_MANY_REQUESTS
        reset_at = response.headers["x-ratelimit-reset"].to_i
        reset_in = (reset_at - Time.now.to_i).seconds.from_now

        log(
          [
            'msg="Rate limit exceeded. Rescheduling."',
            "status=#{response.status}",
            "limit=#{response.headers['x-ratelimit-limit']}",
            "remaining=#{response.headers['x-ratelimit-remaining']}",
            "reset=#{response.headers['x-ratelimit-reset']}",
            "body=#{response.body.to_json}"
          ].join(" ")
        )

        IntercomUserUpdateWorker.perform_at(
          reset_in.to_f,
          connection_authorization_id,
          connection_history_id,
          user
        )
      elsif !response.success?
        connection_history.upsert_failed_contacts
        log(
          [
            'msg="Unable to update intercom user."',
            "status=#{response.status}",
            "body=#{response.body.to_json}"
          ].join(" ")
        )
      elsif response.success?
        connection_history.upsert_successful_contacts
      end
    end

    private

      def log(message, level = :error)
        logger.send(level, "#{self.class}: #{message}")
      end
  end
end
