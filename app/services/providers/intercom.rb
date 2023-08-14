module Providers
  class Intercom
    API_URL = "https://api.intercom.io".freeze

    attr_reader :access_token

    def initialize(access_token)
      @access_token = access_token
    end

    # Public: Query the Intercom API for users with a matching email address.
    #
    #         If the response from Intercom is a 429 (too many requests),
    #         the headers are parsed for a time when the rate limit will
    #         be reset and a TryLater error is raised with that information.
    #
    #         This allows us to decouple our logic from the specifics of the
    #         Intercom API.
    #
    #         Intercom will return the following headers with the API
    #         response:
    #
    #         - X-RateLimit-Limit: 180
    #         - X-RateLimit-Remaining: 0
    #         - X-RateLimit-Reset: 1396447320
    #
    # Returns a Hashie object representing the first matched user
    def find_user_by_email(email)
      raise ArgumentError, "email is required" unless email.present?
      result = get("/users?email=#{URI.encode(email)}")
      raise TryLater, result.headers["x-ratelimit-reset"] if result&.status == 429
      raise ConnectionError, result.body.errors.map(&:message).join(", ") if result.body.key? :errors
      result.body&.users&.first
    end

    def update_user(user)
      log([
        'msg="Sending user update request"',
        "json=#{user.to_json}"
      ].join(" "))

      response = post("/users", user)
      # Logging::ApiLogger.log(channel: 'Intercom::update_user', direction: 'up', payload: "Updating User #{user.inspect}", response_code: "Starting #{Time.now} #{response.inspect}", account_id: nil, score_id: nil,  response: response.inspect)
      return response
    end

    def update_company(group)
      log([
        'msg="Sending company update request"',
        "json=#{group.to_json}"
      ].join(" "))

      post("/companies", group)
    end

    def get_all_tags
      log([
        'msg="Getting All Tag company update request"',
      ].join(" "))
      get("/tags")
    end

    def create_tag(name)
      post("/tags", { name: name })
    end

    def delete_tag(id)
      delete("/tags/#{id}")
    end

    def tag_entity(entity, tag_id, scope)
      entity = entity.with_indifferent_access
      intercom_scope = scope == "user" ? "users" : "companies"
      Logging::ApiLogger.log(channel: "IntercomWorker", direction: "up", payload: "TAGGING #{entity} - #{tag_id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil,  response: "N/A")
      if tag_id.is_a?(Array)
        result = nil
        tag_id.each do |tag|
          result = tag_entity(entity, tag, scope)
        end
        return result
      else
        if scope == "user"
          json_body = entity["intercom_id"].present? ?
          {
            id: entity["intercom_id"]
          }
          :
          {
            "user_id": entity["tracking_id"]
          }

        else
          json_body = entity["intercom_id"].present? ?
          {
            id: entity["intercom_id"]
          }
          :
          {
            "company_id": entity["tracking_id"]
          }
        end
        result = post("/tags/", {
          id: tag_id.to_s,
          intercom_scope =>  [json_body]
        })
        Logging::ApiLogger.log(channel: "IntercomWorker", direction: "up", payload: "#{result.inspect} - #{tag_id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil,  response: result.to_s)
        if result.status == 200
          return true
        else
          result&.body.to_s
        end
      end
    end

    ConnectionError = Class.new(StandardError)
    TryLater = Class.new(StandardError)

    private

      delegate :get, :post, :delete,  to: :connection

      def log(message, level = :info)
        Rails.logger.send(level, "Providers::Intercom: #{message}")
      end

      def post(path, params = {}, headers = {})
        request(:post, path, params, headers)
      end

      def request(method, path, params = {}, headers = {})
        response = connection.send(method) do |request|
          request.path = path
          request.headers["Content-Type"] = "application/json"
          request.headers["Accept"] = "application/json"
          request.headers.merge(headers)
          request.body = params
        end

        response
      rescue Faraday::ParsingError => e
        log("#{method.to_s.upcase} #{path}: #{e}", :error)

        raise
      end

      def connection
        @connection ||= Faraday.new(url: API_URL) do |conn|
          conn.request :json
          conn.request :authorization , :Bearer, access_token
          conn.use FaradayMiddleware::Mashify
          conn.use Faraday::Response::ParseJson
          conn.adapter Faraday.default_adapter
        end
      end
  end
end
