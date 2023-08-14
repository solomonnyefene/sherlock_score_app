require "google/api_client/client_secrets"
require "google/apis/gmail_v1"

module Providers
  class Gmail
    def initialize(access_token:, refresh_token:)
      self.refresh_token = refresh_token
      self.access_token = access_token
    end

    def create_draft(email)
      client.create_user_draft(
        "me",
        content_type: "message/rfc822",
        upload_source: mail(email)
      )
    end

    def send_email(email)
      client.send_user_message(
        "me",
        content_type: "message/rfc822",
        upload_source: mail(email)
      )
    end

    private

      attr_accessor :access_token, :refresh_token

      def client
        @client ||= begin
                      service = Google::Apis::GmailV1::GmailService.new
                      service.client_options.application_name = "Sherlock"
                      service.authorization = secrets.to_authorization
                      service.authorization.refresh!
                      service
                    end
      end

      def mail(email)
        email.symbolize_keys!
        message = Mail.new do
          from email[:from]
          subject email[:subject]
          to ENV["OUTREACH_EMAIL"] || email[:to]
          html_part do
            body email[:body]
            content_type "text/html; charset=UTF-8"
          end
        end
        StringIO.new(message.to_s)
      end

      def secrets
        @secrets ||= Google::APIClient::ClientSecrets.new(
          web: {
            access_token: access_token,
            client_id: ENV["GOOGLE_OAUTH_CLIENT_ID"],
            client_secret: ENV["GOOGLE_OAUTH_CLIENT_SECRET"],
            refresh_token: refresh_token,
            scope: "https://www.googleapis.com/auth/gmail.compose"
          }
        )
      end
  end
end
