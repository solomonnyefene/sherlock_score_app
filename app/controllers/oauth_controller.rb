class OauthController < AuthenticatedController
  def authorize
    auth = request.env['omniauth.auth']

    # Route constraints aren't working for our custom Segment
    # strategy so we have to do a conditional here that redirects
    # if the provider doesn't exist.
    if auth.nil?
      redirect_to '/destinations' if auth.nil?
      return
    end

    # Validate the plan.
    # TODO Sessionize account and product
    if !current_user.accounts.first.subscription.in_good_standing? || current_user.accounts.first.subscription.watson?
      raise "invalid_plan"
    end

    klass = "Oauth::#{auth.provider.camelize}".safe_constantize
    return unless klass

    @oauth_provider = klass.new(request, params, current_user)
    token = @oauth_provider.request_token # Why?
    @oauth_provider.update_connection_authorization(token) # Should up date connection with credentials

    redirect_to "#{ENV['OAUTH_FULL_HOST']}/destinations/#{auth.provider}/configure?success=%E2%9C%94%EF%B8%8F"

  rescue StandardError => e
    redirect_to "#{ENV['OAUTH_FULL_HOST']}/destinations?error=#{e.message}&provider=#{auth.provider}"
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

    redirect_to "#{ENV['OAUTH_FULL_HOST']}/destinations?error=#{error_type}&provider=#{provider}"
  end
end
