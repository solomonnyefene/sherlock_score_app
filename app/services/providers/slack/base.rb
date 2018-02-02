module Providers
  module Slack
      class Base
        API_URL = '//slack.com'.freeze

        attr_reader :credentials

        def initialize(credentials)
          @credentials = credentials
        end

        def send_message(message)
          post("#{API_URL}/api/chat.postMessage", message.merge({
            token: credentials['access_token']
          }), { :content_type => 'application/x-www-form-urlencoded' })
        end

        def send_ephemeral_message(message)
          puts message.merge({
            token: credentials['access_token']
          })
          post("#{API_URL}/api/chat.postEphemeral", message.merge({
            token: credentials['access_token']
          }), { :content_type => 'application/x-www-form-urlencoded' })
        end

        def update_message(message)
          post("#{API_URL}/api/chat.update", message.merge({
            token: credentials['access_token']
          }), { :content_type => 'application/x-www-form-urlencoded' })
        end

        def delete_message(channel, ts)
          post("#{API_URL}/api/chat.delete", {
            ts: ts,
            channel: channel,
            token: credentials['access_token']
          }, { :content_type => 'application/x-www-form-urlencoded' })
        end

        def respond_with_url(url, message)
          # TODO: Be responsible for stripping `http:` or `https:`
          # instead of the caller.
          post(url, message.merge({
            token: credentials['access_token']
          }), { :content_type => 'application/json' })
        end

        def fetch_channels
          post("#{API_URL}/api/channels.list", {
            token: credentials['access_token'],
            exclude_members: true,
            exclude_archived: true
          }, { :content_type => 'application/x-www-form-urlencoded' })
        end

        private

        def log(message, level = :info)
          Rails.logger.send(level, "Slack: #{message}")
        end

        def post(path, params = {}, headers = {})
          request(:post, path, params, headers)
        end

        def request(method, path, params = {}, headers = {})
          response = conn.send(method) do |request|
            request.path = path
            request.headers['Content-Type'] = headers[:content_type]
            request.headers.merge(headers)
            request.body = params
          end

          response.body
        rescue Faraday::ParsingError => e
          log("#{method.to_s.upcase} #{path}: #{e}", :error)

          raise
        end

        def conn
          # Use `https:` as a prefix because slack uses
          # different subdomains. This is the only way
          # to swap out urls?
          @conn ||= Faraday.new(url: 'https:') do |conn|
            conn.request :url_encoded
            conn.request :json
            conn.use FaradayMiddleware::Mashify
            conn.use Faraday::Response::ParseJson
            conn.adapter Faraday.default_adapter

            conn.response :logger, ::Logger.new(STDOUT), bodies: true
          end
        end
      end
  end
end
