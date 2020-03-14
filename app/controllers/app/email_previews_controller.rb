module App
  class EmailPreviewsController < KmAuthenticatedController
    before_action :gatekeeper

    def create
      render_error(status: 400, messages: alert.errors.full_messages) &&
        return if alert.invalid?
      subjects = AlertSubjects.new(alert: alert, end_time: 7.days.ago).all
      formatter = target && Alerts::EmailFormatter.new(alert)
      @email = formatter.format_messages(subjects).first
    end

    private

    def alert
      @alert ||= current_product
        .alerts
        .build(
          default_params[:alert].merge(email_params[:alert])
        )
    end

    def target
      @target ||= alert.build_target(email_params[:target])
    end

    def default_params
      {
        alert: {
          filter_type: 'custom',
          frequency: 'realtime'
        }
      }
    end

    def email_params
      params.require(:email).permit(
        alert: %i[
          filter_type
          frequency
          live
          name
          scope
          score_id
          segment_id
        ].push(
          custom_filter: {}
        ),
        target: [
          :name,
          detail: [:recipient_id, :sender_id, :subject, content: {}]
        ]
      ).tap do |permitted|
        permitted[:target][:detail][:content] &&
        permitted[:target][:detail][:content][:blocks].each do |block|
          block[:inlineStyleRanges] = [] if block[:inlineStyleRanges].first == ""
        end
      end
    end

    def gatekeeper
      raise ActiveRecord::RecordNotFound unless Gatekeeper.enabled?(:emails, current_user)
    end
  end
end

