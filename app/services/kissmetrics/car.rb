module Kissmetrics
  class CAR
    REGISTRATION_ENDPOINT = '/app/score_app/registrations'.freeze
    MSI_ENDPOINT = '/app/score_app/monitored_segment_integrations'.freeze

    extend Tokenable

    def self.register!(timezone: 'UTC')
      log 'Registering new Score user with Kissmetrics.'
      raw_response = request(:post, REGISTRATION_ENDPOINT, timezone: timezone )

      CarResponse.new(raw_response)
    end

    def self.create_monitored_segment_integrations!(params)
      log 'Creating new Monitored Segment Integration with Kissmetrics.'
      raw_response = request(:post, MSI_ENDPOINT, params)

      CarResponse.new(raw_response)
    end

    def self.update_monitored_segment_integration!(params)
      log 'Updating a Monitored Segment Integration with Kissmetrics.'
      raw_response = request(:put, MSI_ENDPOINT, params)

      CarResponse.new(raw_response)
    end

    def self.delete_monitored_segment_integration!(id)
      log 'Deleting a Monitored Segment Integration with Kissmetrics.'
      raw_response = request(:delete, "#{MSI_ENDPOINT}/#{id}")

      CarResponse.new(raw_response)
    end

    def self.get_monitored_segment_integrations!(product_id)
      log 'Getting Monitored Segment Integrations from Kissmetrics.'
      raw_response = request(:get, MSI_ENDPOINT, { product_id: product_id })

      CarResponse.new(raw_response)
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

    def self.request(method, path, params = {}, headers = {})
      response = connection.send(method) do |request|
        request.path = path
        request.headers.merge(headers)

        request.headers['Content-Type'] = 'application/json'
        request.body = Oj.dump(params, mode: :compat)
      end

      response
    rescue Faraday::ParsingError => e
      log("#{method.to_s.upcase} #{path}: #{e}", :error)

      raise
    end

    def self.connection
      @connection ||= Faraday.new(ENV['CORE_APP_RAILS_URI']) do |faraday|
        faraday.response :logger do |logger|
          logger.filter(/(Token token=)(\w+)/, '\1[REMOVED]')
        end

        faraday.headers['User-Agent'] = ENV['SCORE_APP_USER_AGENT']
        faraday.headers['Authorization'] = token_auth.encode_credentials(token)

        faraday.adapter Faraday.default_adapter
      end
    end
  end
end
