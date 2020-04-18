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
      alert.action_histories.create(payload: email, subject_ids: subjects.first[:id])
    end

    def tokens
      User
        .find(target.detail['sender_id'])
        .connection_authorizations
        .where(integration: 'google-oauth2')
        .first
        .credentials
        .slice('access_token', 'refresh_token')
        .symbolize_keys
    end
  end
end
