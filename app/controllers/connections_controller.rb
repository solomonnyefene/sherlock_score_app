class ConnectionsController < AuthenticatedController
  load_and_authorize_resource :score

  before_action :find_connection_authorization_by_integration
  before_action :find_connection_by_integration, only: :update
  skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

  attr_reader :score, :connection_authorization

  def create
    @connection = Connection.create(create_params)
  end

  def update
    @connection.update(update_params)
  end

  private

    def create_params
      params.permit(:active).merge(
        connection_authorization_id: connection_authorization.id,
        score_id: score.id,
        product_id: score.product_id,
        integration: connection_authorization.integration,
        config: params[:config]&.permit!
      )
    end

    def update_params
      params.permit(:active).merge(
        config: params[:config].permit!
      )
    end

    def find_connection_authorization_by_integration
      @connection_authorization = ConnectionAuthorization.includes(:connections).find_by!(integration: params[:connection_authorization_id] || params[:id], product_id: params[:product_id])
    end

    def find_connection_by_integration
      @connection = Connection.find_by!(
        integration: params[:connection_authorization_id] || params[:id],
        product_id: params[:product_id],
        score_id: params[:score_id])
    end
end
