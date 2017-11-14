class OauthController < AuthenticatedController
  def create
    auth = request.env['omniauth.auth']
    klass = "Oauth::#{auth.provider.classify}".safe_constantize
    return unless klass

    @oauth_provider = klass.new(request, params, current_user)
    token = @oauth_provider.request_token
    @oauth_provider.update_authorization(token)

    redirect_to "#{ENV['OAUTH_FULL_HOST']}/external_data/#{auth.provider}"
  end

  def error
    error = request.env['omniauth.error']

    # Figure out who the provider is. This isn't passed anywhere.
    # Thanks to https://gist.github.com/jiggneshhgohel/4a79aa26cb628533fe132295cffc45b2
    # and Nate.
    strategy = request.env['omniauth.error.strategy']
    provider = strategy.class.name.demodulize.downcase

    redirect_to "#{ ENV['OAUTH_FULL_HOST'] }/destinations/#{ provider }/connect?error=#{ error.code || error.error }"
  end

  private
end
