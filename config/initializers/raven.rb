Raven.configure do |config|
  config.dsn = ENV['SENTRY_DSN'] if Rails.env.production?
  config.sanitize_fields = Rails.application.config.filter_parameters.map(&:to_s)

  # Exclude any Webhook exceptions since they are customer-owned APIs. We cannot
  # control when there are client, server, or network errors so let's not send them to Sentry.
  # Faraday exceptions will still be thrown, though, in the case of a bad method call.
  config.excluded_exceptions += ['Workers::Targets::WebhookError']
end
