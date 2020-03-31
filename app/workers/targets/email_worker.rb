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
      @client ||= Providers::Gmail.new(**tokens)
    end

    def send_message
      return client.send_email(message) if target.detail['action'] == 'send'
      client.create_draft(message)
    end

    def tokens
      Auth0User.new(user_id).tokens('google-oauth2')
    end

    def user_id
      user = User.find(target.detail['sender_id'])
      connection =
        user.connection_authorizations.where(integration: 'auth0').first
      connection.metadata.dig('raw_info', 'sub')
    end
  end
end

