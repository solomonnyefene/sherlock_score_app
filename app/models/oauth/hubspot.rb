module Oauth
  class Hubspot < Oauth::Base
    def connection_authorization
      @connection_authorization ||= ConnectionAuthorization.find_or_initialize_by(
        integration: :hubspot,
        product_id: product.id
      )
    end

    def request_token; end

    def update_connection_authorization
      connection_authorization.update(
        user_id: user.id,
        credentials: {
          access_token: auth['credentials']['token'],
          expires_at: auth['credentials']['expires_at'],
          refresh_token: auth['credentials']['refresh_token']
        },
        metadata: auth['extra']
      )
      product.scores.each do |score|
        Connections::RefreshWorker.perform_async({
          full: true,
          integrations: %i[hubspot],
          score_id: score.id
        })
      end
    end

    private

    def auth
      puts "THIS IS REQUEST #{request.inspect}"
      @auth ||= request.env['omniauth.auth']
    end
  end
end
