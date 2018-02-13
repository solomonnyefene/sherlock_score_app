class ConnectionAuthorizationsController < AuthenticatedController
  load_and_authorize_resource :product
  load_and_authorize_resource :connection_authorization, only: :index, through: :product
  before_action :find_connection_authorization_by_provider, only: :show

  def index
    @connection_authorizations = @connection_authorizations.includes(:connections )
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

  def find_connection_authorization_by_integration
    @connection_authorizations = ConnectionAuthorizations.includes(:connections).find_by!(integration: params[:id], product_id: params[:product_id])
  end
end
