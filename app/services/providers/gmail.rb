require 'google/apis/gmail_v1'

module Providers
  class Gmail
    def initialize(token:)
      self.token = token
    end

    def send_email(email)
      client.send_user_message(
        'me',
        content_type: 'message/rfc822',
        upload_source: mail(email)
      )
    end

    private

    attr_accessor :token

    def client
      @client ||= begin
                    service = Google::Apis::GmailV1::GmailService.new
                    service.client_options.application_name = 'Sherlock'
                    service.authorization = token
                    service
                  end
    end

    def mail(email)
      message = Mail.new do
        from email[:from]
        subject email[:subject]
        to email[:to]

        html_part do
          body email[:body]
          content_type 'text/html; charset=UTF-8'
        end
      end
      StringIO.new(message.to_s)
    end
  end
end
