module App
  class AlertsController < KmAuthenticatedController
    load_resource :product, parent: true
    load_and_authorize_resource :alert, except: %i[index preview]

    FILTER_FIELDS = %i[
      activation_filter
      custom_filter
      score_filter
    ].freeze

    def index
      authorize! :read, @product

      @alerts = @product.alerts.includes(:target).where.not(targets: { name: :email })
    end

    def show; end

    def create
      if @alert.invalid?
        render_error status: 400, messages: @alert.errors.full_messages
      else
        @alert.save

        Target.create(
          alert: @alert,
          connection_authorization: @alert.connection_authorization,
          detail: {
            channel_id: @alert.slack_channel_id
          },
          name: "slack"
        )

        RefreshAlertWorker.perform_async(@alert.id)
      end
    end

    def preview
      alert = Alert.new(**create_params.to_h.symbolize_keys)

      authorize! :create, alert

      if alert.invalid?
        render_error status: 400, messages: alert.errors.full_messages
      else
        formatter = Alerts::SlackFormatter.new(alert)

        subjects = AlertSubjects.new(alert: alert, end_time: 7.days.ago).all
        messages = formatter.format_messages(subjects)

        render json: { message: messages.first }, status: :ok
      end
    end

    def update
      @alert.update(update_params)

      if @alert.invalid?
        render_error status: 400, messages: @alert.errors.full_messages
      end

      RefreshAlertWorker.perform_async(@alert.id)
    end

    def destroy
      @alert.destroy
    end

    private

      def create_params
        update_params.merge(product_id: @product.id)
      end

      def update_params
        whitelisted_params = params.permit(
          :activation_id,
          :channel,
          :connection_authorization_id,
          :filter_type,
          :frequency,
          :live,
          :name,
          :new_user_action,
          :scope,
          :score_id,
          :segment_id,
          :slack_channel_id,
          :intercom_tag_ids,
          display_traits: []
        )

        FILTER_FIELDS.each do |field|
          if params.key?(field)
            if params[field].nil?
              whitelisted_params.merge!({ field => nil })
            else
              # bypass key whitelisting, as filters are nested recursively
              whitelisted_params.merge!({ field => params.require(field).permit! })
            end
          end
        end

        whitelisted_params.merge(
          # this effectively resets the alert, indicating to the alerts worker that the next run is
          # the first (with this particular configuration)
          refreshed_at: nil
        )
      end
  end
end
