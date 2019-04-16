module Providers
  class Slack
    API_URL = '//slack.com'.freeze

    attr_reader :credentials

    def initialize(credentials)
      @credentials = credentials
    end

    def send_message(message)
      post("#{API_URL}/api/chat.postMessage", message.merge(post_params), form_headers)
    end

    def send_ephemeral_message(message)
      post("#{API_URL}/api/chat.postEphemeral", message.merge(post_params), form_headers)
    end

    def update_message(message)
      post("#{API_URL}/api/chat.update", message.merge(post_params), form_headers)
    end

    def delete_message(**kwargs)
      post("#{API_URL}/api/chat.delete", kwargs.merge(post_params), form_headers)
    end

    def respond_with_url(url, message)
      # TODO: Be responsible for stripping `http:` or `https:`
      # instead of the caller.
      post(url, message.merge(post_params), { content_type: 'application/json' })
    rescue Faraday::ParsingError => e
      raise unless e.message.include?("unexpected token at 'ok'")
    end

    def fetch_channels
      post("#{API_URL}/api/channels.list", {
        exclude_members: true,
        exclude_archived: true,
        token: credentials['access_token']
      }, form_headers)
    end

    def fetch_users
      post("#{API_URL}/api/users.list", {
        exclude_members: true,
        exclude_archived: true,
        token: credentials['access_token']
      }, form_headers)
    end

    def marketing_im(user:, blocks:)
      response = open_im(user)

      raise "failed to open Slack IM with user #{user}: #{response&.body&.to_json}" unless response&.success?

      send_message(
        channel: response.body.channel.id,
        blocks: blocks.map(&method(:markdown_block)).to_json
      )
    end

    private

    def open_im(user_id)
      post("#{API_URL}/api/im.open", {
        user: user_id,
        token: credentials['access_token']
      }, form_headers)
    end

    def markdown_block(text)
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: text
        }
      }
    end

    def post_params
      { token: credentials['access_token'] }
    end

    def form_headers
      { content_type: 'application/x-www-form-urlencoded' }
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
        request.headers['Content-Type'] = headers[:content_type]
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
      @faraday ||= Faraday.new(url: 'https:') do |conn|
        conn.request :url_encoded
        conn.request :json
        conn.use FaradayMiddleware::Mashify
        conn.use Faraday::Response::ParseJson
        conn.adapter Faraday.default_adapter

        if ENV.key?('REQUEST_DEBUG')
          conn.response :logger, ::Logger.new(STDOUT), bodies: true
        end
      end
    end
  end
end
