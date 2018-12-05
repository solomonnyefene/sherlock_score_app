# Recieves an message from Slack, and responds appropriately.  Uses
# Slackbot::Router to find which Slackbot::Controller should respond to the
# request.  Instantiates the controller with the request as context and invokes
# the appropriate action similar to Rails.  This is primarily a means of
# organizing the various conversations which can have many request-response
# paths.
class SlackbotWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'slackbot'

  def perform(request)
    request_params = request.deep_symbolize_keys

    route = Slackbot::Router.match(request_params)
    controller_class = route[:controller].safe_constantize
    controller = controller_class.new(request_params)

    controller.send(route[:action])
  end
end
