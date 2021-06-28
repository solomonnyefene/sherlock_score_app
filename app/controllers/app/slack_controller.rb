module App
  class SlackController < KmAuthenticatedController
    load_resource :product, parent: true

    RESET_CONNECTION_ON = %w[account_inactive].freeze

    def channels
      authorize! :read, @product

      slack_auth = @product.connection_authorizations.where(integration: "slack").first

      unless slack_auth
        return render_error status: 404, messages: ["Slack has not been connected"]
      end

      slack = Providers::Slack.new(slack_auth.credentials)

      response = slack.fetch_channels

      raise "invalid Slack response: #{response.status} '#{response.body}'" unless response.status == 200

      unless response.body["ok"]
        error = response.body["error"]

        if RESET_CONNECTION_ON.include?(error)
          slack_auth.destroy! # force a reauth

          return render_error status: 404, messages: ["Slack connection is invalid: #{error}"]
        else
          raise "unexpected Slack error status: #{error}"
        end
      end

      next_cursor = response.body["response_metadata"]["next_cursor"]
      channels = response.body["channels"]
      if next_cursor.present?
        channels = slack.fetch_channels_with_cursor(channels, next_cursor)
      end

      raise "no Slack channels available: #{response.body}" unless channels.present?

      render json: {
        connection_authorization_id: slack_auth.id,
        channels: channels.map { |c| c.to_hash.slice("id", "name") },
      }
    end
  end
end
