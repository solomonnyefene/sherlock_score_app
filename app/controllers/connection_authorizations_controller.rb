class ConnectionAuthorizationsController < AuthenticatedController
  load_and_authorize_resource :product, only: %i(index show destroy)
  skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

  attr_reader :connection_authorization

  def index
    @connection_authorizations = @product.connection_authorizations.includes(:connections)
  end

  def show; end

  def update_mapping
    connection_authorization.metadata["mapping"] = update_mapping_params
    connection_authorization.save!
  end

  def destroy
    auth = @product.connection_authorizations.find(params[:id])
    if auth.integration == "pipedrive"
      PipedriveDisconnectWorker.perform_async(auth.credentials["refresh_token"])
    end

    auth.destroy
    head :no_content
  end

  def update
    @current_connection_authorization = current_product.connection_authorizations.find(params[:id])

    # Partial updates get sent to this endpoint so we must ensure values
    # get merged instead and not overwritten.
    @current_connection_authorization.update(
      credentials: (@current_connection_authorization.credentials || {}).merge(
        connection_authorization_params[:credentials] || {}
      ),
      metadata: (@current_connection_authorization.metadata || {}).merge(
        connection_authorization_params[:metadata] || {}
      )
    )
  end

  private

    def update_mapping_params
      mapping_params = params[:mapping]&.keys
      params.require(:mapping).permit(mapping_params)
    end

    def connection_authorization
      @connection_authorization =
        ConnectionAuthorization
        .includes(:connections)
        .find_by!(integration: params[:connection_authorization_id] || params[:id], product_id: params[:product_id])
    end
    helper_method :connection_authorization

    # api_token is a helper method that masks the sensitive api_token
    # value. All but the last four characters are masked.
    def api_token
      creds = @current_connection_authorization&.credentials || connection_authorization.credentials
      if creds.present? && creds["api_token"].present?
        val = creds["api_token"]
        masked = "●" * (val.length - 4)
        masked = masked + val.last(4)
        return masked
      end
    end
    helper_method :api_token

    def connection_authorization_params
      params.permit(credentials: {}, metadata: {})
    end
end
