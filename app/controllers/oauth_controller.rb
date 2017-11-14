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

  def failure
    puts 'hi'
    puts request.env['omniauth']
    puts 'from env'
    puts params
    puts 'and params'
    redirect_to "#{ENV['OAUTH_FULL_HOST']}/destinations/#{  }"
  end

  private

  def oauth_product
    current_product || current_account.default_product
  end
end
