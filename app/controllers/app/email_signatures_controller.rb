module App
  class EmailSignaturesController < KmAuthenticatedController
    private

    def connections
      @connections ||=
        current_product
        .connection_authorizations
        .includes(user: [:email_signature])
        .where(integration: 'google-oauth2')
    end
    helper_method :connections
  end
end
