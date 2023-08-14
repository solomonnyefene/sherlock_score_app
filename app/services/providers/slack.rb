module Providers
  class Slack
    API_URL = "//slack.com".freeze

    attr_reader :credentials

    def initialize(credentials)
      @credentials = credentials
    end

    def send_message(message)
      return unless credentials
      post("#{API_URL}/api/chat.postMessage", message.merge(post_params), form_headers)
    end

    def join_channel(channel)
      return unless credentials

      post("#{API_URL}/api/conversations.join", { channel: channel, scope: "channels:join" }.merge(post_params), form_headers)
    end
    def member_of_channel(channel)
      return unless credentials

      return post("#{API_URL}/api/conversations.info", { channel: channel }.merge(post_params), form_headers)
    end

    def respond_with_url(url, message)
      return unless credentials
      # TODO: Be responsible for stripping `http:` or `https:`
      # instead of the caller.
      post(url, message.merge(post_params), { content_type: "application/json" })
    rescue Faraday::ParsingError => e
      raise unless e.message.include?("unexpected token at 'ok'")
    end

    def fetch_channels
      return unless credentials
      post("#{API_URL}/api/conversations.list", {
        exclude_archived: true,
        token: credentials["access_token"],
        limit: 1000,
      }, form_headers)
    end

    #TODO Implemented function to fetch channel with a cursor. Will have to refactor and merge with fetch_channels function above.
    def fetch_channels_with_cursor(channels, next_cursor)
      return unless credentials
      return channels if next_cursor.blank?
      new_next_cursor = next_cursor

      while new_next_cursor.present?
        response = post("#{API_URL}/api/conversations.list", {
          exclude_archived: true,
          token: credentials["access_token"],
          cursor: new_next_cursor,
          limit: 1000,
        }, form_headers)
        return channels if response.status != 200
        channels += response.body["channels"]
        new_next_cursor = response.body["response_metadata"]["next_cursor"]
      end

      return channels
    end

    # TODO is this used?
    def fetch_users
      return unless credentials
      post("#{API_URL}/api/users.list", {
        token: credentials["access_token"],
      }, form_headers)
    end

    def marketing_im(user:, message:)
      response = open_im(user)

      raise "failed to open Slack IM with user #{user}: #{response&.body&.to_json}" unless response&.success?

      send_message(
        channel: response.body.channel.id,
        text: message,
      )
    end

    private

      def open_im(user_id)
        return unless credentials
        post("#{API_URL}/api/conversations.open", {
          users: user_id, # comma separated if multiple
          token: credentials["access_token"],
        }, form_headers)
      end

      def post_params
        { token: credentials["access_token"] }
      end

      def form_headers
        { content_type: "application/x-www-form-urlencoded" }
      end

      def log(message, level = :info)
        Rails.logger.send(level, "Slack: #{message}")
      end

      def post(path, params = {}, headers = {})
        request(:post, path, params, headers)
      end

      def request(method, path, params = {}, headers = {})
        faraday.send(method) do |request|
          request.path = path
          request.headers["Content-Type"] = headers[:content_type]
          request.headers.merge(headers)
          request.body = params
        end
      rescue Faraday::ParsingError => e
        log("#{method.to_s.upcase} #{path}: #{e}", :error)

        raise
      end

      def faraday
        # Use `https:` as a prefix because slack uses
        # different subdomains. This is the only way
        # to swap out urls?
        @faraday ||= Faraday.new(url: "https:") do |conn|
          conn.request :url_encoded
          conn.request :json
          conn.use FaradayMiddleware::Mashify
          conn.use Faraday::Response::ParseJson
          conn.adapter Faraday.default_adapter

          if ENV.key?("REQUEST_DEBUG")
            conn.response :logger, ::Logger.new(STDOUT), bodies: true
          end
        end
      end
  end
end
