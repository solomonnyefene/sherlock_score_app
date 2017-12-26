module Kissmetrics
  class CAR
    REGISTRATION_ENDPOINT = '/app/score_app/registrations'.freeze
    MSI_ENDPOINT = '/app/score_app/monitored_segment_integrations'.freeze

    extend Tokenable

    def self.register!(timezone: 'UTC')
      log 'Registering new Score user with Kissmetrics.'
      raw_response = post(REGISTRATION_ENDPOINT, timezone: timezone)

      CarResponse.new(raw_response)
    end

    def self.createMSI!()
    end

    def self.updateMSI()
    end

    def self.destroyMSI()
    end

    def self.getMSI()
    end

    def self.log(message, level = :info)
      Rails.logger.send(level, "CAR: #{message}")
    end

    def self.token_auth
      ActionController::HttpAuthentication::Token
    end

    def self.token
      to_jwt(
        iss: ENV['JWT_OUTGOING_ISSUERS'],
        aud: ENV['JWT_OUTGOING_AUDIENCE'],
        token: ENV['KM_API_TOKEN']
      )
    end

    def self.post(url, params = {})
      connection.post do |request|
        request.url url
        request.headers['User-Agent'] = ENV['SCORE_APP_USER_AGENT']
        request.headers['Authorization'] = token_auth.encode_credentials(token)
        request.headers['Content-Type'] = 'application/json'
        request.body = Oj.dump(params, mode: :compat)
      end
    end

    def self.connection
      @connection ||= Faraday.new(ENV['CORE_APP_RAILS_URI']) do |faraday|
        faraday.response :logger do |logger|
          logger.filter(/(Token token=)(\w+)/, '\1[REMOVED]')
        end
        faraday.adapter Faraday.default_adapter
      end
    end
  end
end
