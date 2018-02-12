class ConnectionsController < AuthenticatedController
  load_and_authorize_resource :product
  load_and_authorize_resource :connection, only: :index, through: :product
  before_action :find_connection_by_provider, :only => :show

  def index
    @connections = @connections.includes(:connection_configs)
  end

  def show; end

  def slack_channels
    slack_connection = @product.connections.where(provider: 'slack').first
    slack = Providers::Slack::API.new(slack_connection.credentials)
    response = slack.fetch_channels

    render json: {
      success: true,
      data: {
        slackChannels: response['channels']
      }
    }
  end

  private


  def find_connection_by_provider
    @connection = Connection.includes(:connection_configs).find_by!(provider: params[:id], product_id: params[:product_id])
  end
end
