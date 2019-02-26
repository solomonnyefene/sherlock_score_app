module Oauth
  class Salesforce < Oauth::Base
    SALESFORCE_INTEGRATION = 'salesforce'.freeze

    def request_token; end

    def connection_authorization
      @connection_authorization ||= salesforce_connection_authorization
    end

    def update_connection_authorization(_)
      auth = request.env['omniauth.auth']

      connection_authorization.update(
        integration: SALESFORCE_INTEGRATION,
        product_id: @product.id,
        user_id: @user.id,
        metadata: auth['info'],
        credentials: {
          access_token: auth['credentials']['token'],
          refresh_token: auth['credentials']['refresh_token'],
          # NOTE Salesforce credential expiration varies by instance,
          # so we'll have to check every request...
          expires_at: auth['credentials']['expires']
        }
      )

      sf = Providers::Salesforce::Api.new(
        connection_authorization_id: connection_authorization.id,
        access_token: connection_authorization.credentials['access_token'],
        refresh_token: connection_authorization.credentials['refresh_token'],
        urls: auth['info']['urls']
      )

      # Prep the fields and permissions
      # TODO Move `update_profiles` to a worker?
      if !sf.has_custom_field_permissions
        connection_authorization.destroy
        raise 'invalid_permissions'
      end

      sf.create_fields
      Connections::SalesforceProfilesWorker.perform_async(connection_authorization.id)
    end

    private

    # Finds or creates a Connection row for this product.
    def salesforce_connection_authorization
      ConnectionAuthorization.find_or_initialize_by(
        product_id: @product.id,
        integration: SALESFORCE_INTEGRATION,
        user_id: @user.id
      )
    end
  end
end
