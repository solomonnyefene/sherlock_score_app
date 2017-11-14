class OauthController < AuthenticatedController
  def create
    auth = request.env['omniauth.auth']
    puts auth
    return
    klass = "Oauth::#{auth.provider.classify}".safe_constantize
    return unless klass

    @oauth_provider = klass.new(request, params, current_user, oauth_product)
    token = @oauth_provider.request_token
    @oauth_provider.update_authorization(token)

    redirect_to "#{ENV['OAUTH_FULL_HOST']}/external_data/#{auth.provider}"
  end

  def error
    error = request.env['omniauth.error']

    # Figure out who the provider is. This isn't passed anywhere.
    # Thanks to https://gist.github.com/jiggneshhgohel/4a79aa26cb628533fe132295cffc45b2
    strategy = request.env['omniauth.error.strategy']
    provider = provider_name_from_oauth_strategy_class(strategy.class)

    redirect_to "#{ENV['OAUTH_FULL_HOST']}/destinations/#{ provider }/connect?error=#{ error.code || error.error }"
  end

  private

  def oauth_product
    current_product || current_account.default_product
  end

  def provider_name_from_oauth_strategy_class(oauth_strategy_clazz)
    oauth_strategy_clazz.name.split('::').last.downcase || ''
  end

end
