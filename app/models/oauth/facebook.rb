module Oauth
  class Facebook < Oauth::Base
    def request_token
    end

    def connection
      @connection ||= facebook_connection
    end

    def update_connection(_)
      auth = request.env['omniauth.auth']
      connection.update(
        provider: auth['provider'],
        product_id: @product.id,
        user_id: @user.id,
        credentials: {
          access_token: auth.credentials['token'],
          expires_at: Time.at(auth.credentials['expires_at']).utc,
        }
      )
    end

    private

    def facebook_connection
      Connection.find_or_initialize_by(
        product_id: @product.id,
        provider: 'facebook',
        user_id: @user.id
      )
    end
  end
end
