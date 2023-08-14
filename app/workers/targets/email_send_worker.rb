require_relative "../../../lib/redlock/lock_manager"

module Targets
  # Public: Manage the process of sending a message as an email.
  #
  #         We send via a customer's Gmail account.
  class EmailSendWorker
    include Sidekiq::Worker

    sidekiq_options queue: :alert, lock: :until_executed
    sidekiq_options retry: 3

    LOCK_TTL = 3600000 # 1h
    private_constant :LOCK_TTL

    # Public: Send the message as an email
    #
    # alert_id - A String of the ID of the Alert that triggered the message.
    # message  - A Hash containing the data representing the email fields.
    #
    # Returns nil
    def perform(alert_id, message, refreshed_at, subject_id)
      self.alert = Alert.find(alert_id)
      self.target = alert.target
      self.message = message.symbolize_keys
      self.subject_id = message[:subject_id]
      send_message
      track_events
    end

    def self.execution_status
      return TargetExecution.SCHEDULED
    end

    private

      attr_accessor :alert, :message, :target, :refreshed_at, :subject_id

      def api_key
        alert.product.api_key
      end

      def client
        @client ||= Providers::Gmail.new(**tokens)
      end

      def redlock
        ::Redlock::LockManager.client
      end

      def lock_key
        "EmailSendWorker::#{alert.id}-#{message[:to]}"
      end

      # https://www.rubydoc.info/github/google/google-api-ruby-client/Google/Apis/GmailV1/GmailService#send_user_message-instance_method
      def send_message
        email_lock = redlock.lock(lock_key, LOCK_TTL)
        if !email_lock
          log("failed to acquire lock, possible duplicate", :error)
          return
        end

        begin
          res = client.send_email(message)
        # TODO log request/response in the reporting DB

        # An error occurred on the server and the request can be retried.
        rescue Google::Apis::ServerError => error
          log("gmail server error err=#{error.message}", :error)

          # Release the lock to allow a retry.
          redlock.unlock(email_lock)
        # The request is invalid and should not be retried without modification
        rescue Google::Apis::ClientError => error
          log("gmail client error err=#{error.message}", :error)
        # Authorization is required
        rescue Google::Apis::AuthorizationError => error
          log("gmail authorization error err=#{error.message}", :error)
        # An unexpected error occurred
        rescue StandardError => error
          log("unexpected error err=#{error.message}", :error)
        end
      end

      def track_events
        sherlock_tracker = Providers::Sherlock.new(api_key)
        sherlock_tracker.send_event("sherlock_email_sent", tracking_id)
        sherlock_tracker.send_event("sherlock_email_sent:#{alert.id}", tracking_id)
      end

      def tracking_id
        message[:tracking_id]
      end

      def user
        @user ||= User.find_by(email: message[:from])
      end

      def tokens
        connection =
          user.connection_authorizations.where(integration: "google-oauth2").first
        connection.credentials.slice("access_token", "refresh_token").symbolize_keys
      end

      def log(message, level = :info)
        logger.send(level, "#{self.class.name}: #{message} alert_id=#{alert.id} subject_id=#{subject_id}")
      end
  end
end
