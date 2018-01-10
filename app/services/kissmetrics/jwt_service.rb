module Kissmetrics
  class JWTService
    extend Tokenable

    def self.log(message, level = :info)
      Rails.logger.send(level, "#{self.class.name}: #{message}")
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

    def self.get(path, params = {}, headers = {})
      request(:get, path, params, headers)
    end

    def self.post(path, params = {}, headers = {})
      request(:post, path, params, headers)
    end

    def self.put(path, params = {}, headers = {})
      request(:put, path, params, headers)
    end

    def self.delete(path, params = {}, headers = {})
      request(:delete, path, params, headers)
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

    def self.uri
      raise NotImplementedError
    end

    def self.connection
      @connection ||= Faraday.new(uri) do |faraday|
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
