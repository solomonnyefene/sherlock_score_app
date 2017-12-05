class ConnectionsController < AuthenticatedController
  load_and_authorize_resource :product, :only => [:index]
  load_resource :connection, shallow: true

  def index
  end

  def show
    render json: {
      success: true,
      data: connection
    }
  end

  def get_slack_channels
    slack = Providers::Slack.new(connection.config, connection.credentials)
    response = slack.fetch_channels
    puts response
    render json: {
      success: true,
      data: {
        slackChannels: response['channels']
      }
    }
  end

  private

  def connection
    @connection
  end
end
