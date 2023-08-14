module App
  class EmailSignaturesController < KmAuthenticatedController
    load_and_authorize_resource :email_signature, only: %i(destroy update)

    def create
      @user = current_user.accounts.first.users.find(params[:user_id])
      @signature = @user.create_email_signature!(email_signature_params)
    end

    def destroy
      @email_signature.destroy
    end

    def update
      @email_signature.update(email_signature_params)
    end

    private

      def connections
        @connections ||=
          current_product
            .connection_authorizations
            .includes(user: [:email_signature])
            .where(integration: "google-oauth2")
      end

      helper_method :connections

      def email_signature_params
        params.permit(content: {})
      end
  end
end
