class ConnectionsController < AuthenticatedController
  load_and_authorize_resource :product
  load_and_authorize_resource :connection, :except => [:get_slack_channels], :through => :product
  skip_before_action :verify_authenticity_token, :only => :create # per https://github.com/GeekPark/gpk_account/issues/183

  def index
  end

  def create
    connection = product.connections.create(connection_params)
    render json: {
      success: true,
      data: {
        connection: connection
      }
    }
  end

  def show
    render json: {
      success: true,
      data: connection
    }
  end

  def get_slack_channels
    slack_connection = product.connections.where(provider: 'slack').first
    slack = Providers::Slack.new(slack_connection.config, slack_connection.credentials)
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

  def product
    @product
  end

  def connection
    @connection
  end

  def connection_params
    {
      quantile: params.require(:quantile),
      config: params.require(:channels)
    }
  end
end
