class ConnectionsController < AuthenticatedController
  load_and_authorize_resource :product
  load_and_authorize_resource :connection, :except => [:get_slack_channels], :through => :product

  def index
  end

  def show
  end

  def get_slack_channels
    slack_connection = product.connections.where(provider: 'slack').first
    slack = Providers::Slack.new(slack_connection.config, slack_connection.credentials)
    response = slack.fetch_channels

    render json: {
      success: true,
      data: {
        slackChannels: response['channels']
      }
    }
  end

  def monitored_segment_result
    # Job fanout?
  end

  private

  def product
    @product
  end
end
