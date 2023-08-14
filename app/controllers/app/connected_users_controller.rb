module App
  class ConnectedUsersController < KmAuthenticatedController
    private

      def users
        @users ||=
          current_product.connection_authorizations.where(
            integration: params[:connection_authorization_id]
          ).map do |connection|
            if params[:connection_authorization_id] == "google-oauth2" &&
                 !connection.metadata&.send(:[], "scope")&.include?(
                   "https://www.googleapis.com/auth/gmail.compose"
                 )
              next
            end
            {
              connection_authorization_id: connection.id,
              email: connection.user.email,
              id: connection.user.id
            }
          end.compact
      end
      helper_method :users
  end
end
