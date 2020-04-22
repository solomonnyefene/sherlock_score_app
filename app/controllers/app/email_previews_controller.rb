module App
  class EmailPreviewsController < KmAuthenticatedController
    include Emails

    def create
      alert.activation = alert.score.activations.find_by(scope: alert.scope)
      render_error(status: 400, messages: alert.errors.full_messages) &&
        return if alert.invalid?
      @email = formatter.format_messages(subjects).first
    end
  end
end
