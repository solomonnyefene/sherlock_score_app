class ConnectionAuthorizationsController < AuthenticatedController
  load_and_authorize_resource :product
  before_action :find_connection_authorization_by_integration, only: %i[show update_mapping]
  skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

  attr_reader :connection_authorization

  def index
    @connection_authorizations = @product.connection_authorizations.includes(:connections)
  end

  def show; end

  def update_mapping
    connection_authorization.metadata['mapping'] = update_mapping_params
    connection_authorization.save!
  end

  def destroy
    @product.connection_authorizations.find(params[:id]).destroy
    head :no_content
  end

  private

  def update_mapping_params
    mapping_params = params[:mapping]&.keys
    params.require(:mapping).permit(mapping_params)
  end

  def find_connection_authorization_by_integration
    @connection_authorization =
      ConnectionAuthorization
      .includes(:connections)
      .find_by!(integration: params[:connection_authorization_id] || params[:id], product_id: params[:product_id])
  end
end
