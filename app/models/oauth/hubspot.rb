module Oauth
  class Hubspot < Oauth::Base
    def connection_authorization
      @connection_authorization ||= ConnectionAuthorization.find_or_initialize_by(
        integration: :hubspot,
        product_id: product.id,
        user_id: user.id
      )
    end

    def request_token; end

    def update_connection_authorization(_)
      connection_authorization.update(
        credentials: {
          access_token: auth['credentials']['token'],
          expires_at: auth['credentials']['expires_at'],
          refresh_token: auth['credentials']['refresh_token']
        },
        metadata: auth['extra']
      )
      product.scores.each do |score|
        Connections::FullSyncWorker.perform_async(score.id)
      end
    end

    private

    def auth
      @auth ||= request.env['omniauth.auth']
    end
  end
end
