class OauthController < AuthenticatedController
  def authorize
    auth = request.env['omniauth.auth']
    Rails.logger.info("OauthController request=#{request.env} params=#{params} current_user=#{current_user&.id}")

    # Validate the plan.
    # TODO Sessionize account and product
    raise "invalid_plan" unless current_user.accounts.first.subscription.in_good_standing?

    klass = "Oauth::#{auth.provider.camelize}".safe_constantize
    return unless klass

    Rails.logger.info("OauthController klass=#{klass}")
    Rails.logger.info(
      [
        "OauthController auth=#{auth}",
        "extra=#{auth&.extra}",
        "team_url=#{auth&.extra&.raw_info&.dig('url')}",
        "team_name=#{auth&.extra&.raw_info&.dig('team')}",
        "user_name=#{auth&.extra&.raw_info&.dig('user')}",
        "team_id=#{auth&.extra&.raw_info&.dig('team_id')}",
        "user_id=#{auth&.extra&.raw_info&.dig('user_id')}",
        "bot_user_id=#{auth&.extra&.bot_info&.dig('bot_user_id')}"
      ].join(' ')
    )

    oauth_provider = klass.new(request, params, current_user)
    Rails.logger.info("OauthController oauth_provider=#{oauth_provider}")

    token = oauth_provider.request_token # Why?
    oauth_provider.update_connection_authorization(token) # Should up date connection with credentials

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

    Rails.logger.info("OauthController error=#{error} strategy=#{strategy} provider=#{provider}")

    redirect_to "#{request.env['omniauth.origin']}/destinations/#{provider}?error=#{error_type}&provider=#{provider}"
  end

  private

  def redirect_url
    return "#{request.env['omniauth.origin']}?success=1" if request.env['omniauth.origin']
    root_url
  end
end
