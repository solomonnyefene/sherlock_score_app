class OauthController < AuthenticatedController
  def create
    auth = request.env['omniauth.auth']

    klass = "Oauth::#{auth.provider.classify}".safe_constantize
    return unless klass

    @oauth_provider = klass.new(request, params, current_user)
    token = @oauth_provider.request_token # Why?
    @oauth_provider.update_connection(token) # Should up date connection with credentials

    redirect_to "#{ ENV['OAUTH_FULL_HOST'] }/destinations/#{ auth.provider }/config"
  end

  # Redirects the user back the the connection screen with params
  # to display and error message.
  def error
        puts current_user.products.first.id
    error = request.env['omniauth.error']

    # Figure out who the provider is. This isn't passed anywhere.
    # Thanks to https://gist.github.com/jiggneshhgohel/4a79aa26cb628533fe132295cffc45b2
    # and Nate.
    strategy = request.env['omniauth.error.strategy']
    provider = strategy.class.name.demodulize.downcase

    redirect_to "#{ ENV['OAUTH_FULL_HOST'] }/destinations/#{ provider }/connect?error=#{ error.code ? error.code : error.error }"
  end
end
