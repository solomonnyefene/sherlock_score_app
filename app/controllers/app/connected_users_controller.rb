module App
  class ConnectedUsersController < KmAuthenticatedController
    private

    def users
      @users ||=
        current_product
        .connection_authorizations
        .where(integration: params[:connection_authorization_id])
        .map do |connection|
          {
            id: connection.user.id,
            email: connection.user.email,
            connection_authorization_id: connection.id
          }
        end
    end
    helper_method :users
  end
end
