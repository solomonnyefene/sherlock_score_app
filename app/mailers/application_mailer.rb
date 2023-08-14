class ApplicationMailer < ActionMailer::Base
  default from: ENV["APP_SENDGRID_FROM_ADDRESS"].to_s
  layout "mailer"
end
