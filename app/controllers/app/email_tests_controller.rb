module App
  class EmailTestsController < KmAuthenticatedController
    include Emails

    def create
      render_error(status: 400, messages: alert.errors.full_messages) &&
        return if alert.invalid?
      send_email
    end

    private

    def client
      @client ||= Providers::Gmail.new(**tokens)
    end

    def email
      @email ||= formatter.format_messages(
        [subjects.first.merge(contact_email: current_user.email)]
      ).first
    end

    def send_email
      return client.send_email(email) if target.detail['action'] == 'send'
      client.create_draft(email)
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
