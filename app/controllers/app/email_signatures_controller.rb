module App
  class EmailSignaturesController < KmAuthenticatedController
    def create
      @user = current_user.accounts.first.users.find(params[:user_id])
      @signature = @user.create_email_signature!(email_signature_params)
    end

    private

    def connections
      @connections ||=
        current_product
        .connection_authorizations
        .includes(user: [:email_signature])
        .where(integration: 'google-oauth2')
    end
    helper_method :connections

    def email_signature_params
      params.permit(content: {})
    end
  end
end
