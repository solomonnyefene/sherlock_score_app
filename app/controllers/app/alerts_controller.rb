module App
  class AlertsController < KmAuthenticatedController
    load_resource :product, parent: true
    load_and_authorize_resource :alert, except: %i[index preview]

    FILTER_FIELDS = %i[
      activation_filter
      custom_filter
      score_filter
    ].freeze

    EXAMPLE_USERS = [
      {
        id: 1,
        name: 'Example user 1',
        score: 0.235,
        score_change: 0.111,
        email: 'abc@example.com',
        group_name: 'Example account',
        group_id: 2,
        activation_rate: 1.0
      },
      {
        id: 2,
        name: 'Example user 2',
        score: 0.375,
        score_change: 0.03,
        email: 'def@example.com',
        group_name: 'Example account',
        group_id: 2,
        activation_rate: 1.0
      },
      {
        id: 3,
        name: 'Example user 3',
        score: 0.45,
        score_change: -0.5,
        email: 'xyz@example.com',
        group_name: 'Example account',
        group_id: 2,
        activation_rate: 1.0
      },
    ].freeze

    EXAMPLE_ACCOUNTS = [
      {
        id: 1,
        name: 'Example account 1',
        score: 0.235,
        score_change: 0.111,
        total_users: 5,
        active_users: 3,
        activation_rate: 1.0
      },
      {
        id: 2,
        name: 'Example account 2',
        score: 0.375,
        score_change: 0.03,
        total_users: 18,
        active_users: 12,
        activation_rate: 1.0
      },
      {
        id: 3,
        name: 'Example account 3',
        score: 0.45,
        score_change: -0.5,
        total_users: 1,
        active_users: 1,
        activation_rate: 1.0
      },
    ].freeze

    def index
      authorize! :read, @product

      @alerts = @product.alerts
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
          name: 'slack'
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

        subjects = get_subjects(alert)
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

    def get_subjects(alert)
      subjects = nil
      alert.id = params[:id]
      alert.product.query_connection do |connection|
        klasses = {
          daily: Alerts::DailyFrequency,
          realtime: Alerts::RealtimeFrequency
        }

        begin
          ids = klasses[alert.frequency.intern].new(alert, connection, 7.days.ago).subjects
        rescue NoMethodError
          raise "unsupported frequency: #{alert.frequency.inspect}"
        end

        return example_subjects(alert) if ids.empty?

        subjects = Alerts::Query.new(
          alert: alert,
          connection: connection,
          ids: ids
        ).run
      end
      subjects
    end

    def example_subjects(alert)
      if alert.scope == 'user'
        segments = alert.score.segments.user.last(2).map(&:id).join(',')
        EXAMPLE_USERS.map do |user|
          user[:segments] = segments
          user
        end
      else
        EXAMPLE_ACCOUNTS
      end
    end
  end
end
