ActionMailer::Base.smtp_settings = {
  user_name: ENV['APP_SENDGRID_USERNAME'],
  password: ENV['APP_SENDGRID_PASSWORD'],
  domain: ENV['APP_SENDGRID_DOMAIN'],
  address: 'smtp.sendgrid.net',
  port: 587,
  authentication: :plain,
  enable_starttls_auto: true
}
