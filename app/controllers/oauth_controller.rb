class OauthController < AuthenticatedController
  def authorize
    puts "AUTHING>>>> #{request.env['omniauth.auth'].inspect}"
    auth = request.env['omniauth.auth']
    Rails.logger.info("OauthController extra=#{auth&.extra} params=#{params} current_user=#{current_user&.id}")

    # Validate the plan.
    # TODO Sessionize account and product
    
    raise "invalid_plan" unless current_user.accounts.first.subscription.in_good_standing?

    klass = "Oauth::#{auth.provider.camelize}".safe_constantize
    return unless klass
    puts "AUTHING>>>>"
    Rails.logger.info("OauthController klass=#{klass} auth=#{auth} extra=#{auth.extra}")
    oauth_provider = klass.new(request, params, current_user)
    Rails.logger.info("OauthController oauth_provider=#{oauth_provider}")
    oauth_provider.update_connection_authorization
    redirect_to redirect_url
  rescue StandardError => e
    redirect_to "#{request.env['omniauth.origin']}?error=#{e.message}&provider=#{auth.provider}"
  end

  # Redirects the user back the the connection screen with params
  # to display and error message.
  def error
    error_type = request.env['omniauth.error.type']

    # Figure out who the provider is. This isn't passed anywhere.
    # Thanks to https://gist.github.com/jiggneshhgohel/4a79aa26cb628533fe132295cffc45b2
    # and Nate.
    strategy = request.env['omniauth.error.strategy']
    provider = strategy.class.name.demodulize.downcase
    # Rails.logger.info("OauthController error=#{error} strategy=#{strategy} provider=#{provider}")

    redirect_to "#{request.env['omniauth.origin']}/destinations/#{provider}?error=#{error_type}&provider=#{provider}"
  end

  private

  def redirect_url
    return "#{request.env['omniauth.origin']}?success=1" if request.env['omniauth.origin']
    root_url
  end
end
