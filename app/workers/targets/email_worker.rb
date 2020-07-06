require_relative '../../../lib/redlock/lock_manager'

module Targets
  # Public: Manage the process of sending a message as an email.
  #
  #         We send via a customer's Gmail account.
  class EmailWorker
    include Sidekiq::Worker

    sidekiq_options queue: :alert, lock: :until_executed

    # Public: Send the message as an email
    #
    # alert_id - A String of the ID of the Alert that triggered the message.
    # message  - A Hash containing the data representing the email fields.
    #
    # Returns nil
    def perform(alert_id, message)
      self.alert = Alert.find(alert_id)
      self.target = alert.target
      self.message = message
      send_message
      track_events
      alert.touch(:delivered_at)
    end

    private

    attr_accessor :alert, :message, :target

    def api_key
      alert.product.api_key
    end

    def client
      @client ||= Providers::Gmail.new(**tokens)
    end

    def send_message
      redlock_client = ::Redlock::LockManager.client

      # Lock sending an email to user for 1 hr
      email_lock = redlock_client.lock("#{alert.id}-#{message['to']}", 3600000)
      begin 
        if email_lock
          return client.send_email(message) if target.detail['action'] == 'send'
          client.create_draft(message)
        else
          Rails.logger.debug("Repeat email attempted for user #{user.id}")
        end
      rescue StandardError => error
        redlock_client.unlock(email_lock)
        raise error
      end
    end

    def track_events
      sherlock_tracker = Providers::Sherlock.new(api_key)
      sherlock_tracker.send_event('sherlock_email_sent', tracking_id)
      sherlock_tracker.send_event("sherlock_email_sent:#{alert.id}", tracking_id)
    end

    def tracking_id
      message['tracking_id']
    end

    def user
      @user ||= User.find_by(email: message['from'])
    end

    def tokens
      connection =
        user.connection_authorizations.where(integration: 'google-oauth2').first
      connection.credentials.slice('access_token', 'refresh_token').symbolize_keys
    end
  end
end

