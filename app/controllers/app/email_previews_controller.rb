module App
  class EmailPreviewsController < KmAuthenticatedController
    include Emails

    def create
      render_error(status: 400, messages: alert.errors.full_messages) &&
        return if alert.invalid?
      @email = formatter.format_messages(subjects).first
    end
  end
end
