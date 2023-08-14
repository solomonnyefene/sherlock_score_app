module App
  class WebhookPreviewsController < KmAuthenticatedController
    load_and_authorize_resource :product, parent: true

    def create
      render_error(status: 400, messages: workflow.full_error_messages) &&
        return if workflow.invalid?

      render_error(status: 400, messages: "URL is missing") &&
        return unless workflow.target.detail.key?("url")

      subjects = AlertSubjects.new(alert: alert, end_time: 7.days.ago).all

      message = workflow.format_messages(subjects).first
      begin
        result = Faraday.post(
          workflow.target.detail["url"],
          {
            data: message,
            name: alert.name,
            occurred_at: Time.zone.now.to_i * 1000
          }
        )
        rescue Faraday::ConnectionFailed
          render_error(
            messages: "Could not connect to URL: #{workflow.target.detail['url']}",
            status: 400
          ) && return
      end

      render_error(status: 400, messages: result.body) if result.status != 200
    end

    private

      attr_reader :product

      def alert
        workflow.alert
      end

      def workflow
        @workflow ||= Workflow.new(workflow_params.merge(product_id: params[:product_id]))
      end

      def workflow_params
        params.require(:workflow).permit(
          alert: %i[
            activation_id
            filter_type
            frequency
            live
            name
            new_user_action
            scope
            score_id
            segment_id
          ].push(
            activation_filter: {},
            custom_filter: {},
            display_traits: [],
            score_filter: {}
          ),
          target: [
            :name,
            detail: {}
          ]
        )
      end
  end
end
