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
      alert = Alert.find(alert_id)
      self.target = alert.target
      self.message = message
      send_message
      alert.touch(:delivered_at)
    end

    private

    attr_accessor :message, :target

    def client
      @client ||= Providers::Gmail.new(token: token)
    end

    def send_message
      client.send_email(message)
    end

    def token
      identity = Auth0User.new(user_id).identities.find do |identity|
        identity['provider'] == 'google-oauth2'
      end
      identity['access_token']
    end

    def user_id
      "auth0|#{target.detail['sender_id']}"
    end
  end
end

