# frozen_string_literal: true

module Alerts
  # Public: Co-ordinate the data and objects needed to deliver an alert
  #         to a specific target.
  #
  #         We need a way of taking an array of IDs of users/accounts and
  #         turning that into an array of messages formatted for a specific
  #         target. Then we queue a job to handle the process of delivering
  #         the message to the target.
  class DeliveryManager
    include DisplayTraits
    # Public: Create an instance of the DeliveryManager
    #
    # alert      - An Alert that has been triggered by recent events.
    # connection - A database connection object required for running the
    #              query of IDs.
    # formatter  - A class that can take a User or Account object, along with
    #              the alert that has been triggered and convert it into
    #              a Hash that can be delivered to the target.
    # ids        - An Array of IDs that triggered the alert.
    # worker     - A worker that can queue a job to deliver the message to the
    #              target.
    #
    # Returns DeliveryManager
    def initialize(alert:, connection:, formatter:, ids:, worker:)
      self.alert = alert
      self.connection = connection
      self.ids = ids
      self.formatter = formatter.new(alert)
      self.worker = worker
    end

    # Public: Queue a delivery job per message
    #
    # Returns Integer
    def deliver
      alert.action_histories.create(payload: messages, subject_ids: ids) if ids.any?
      if Gatekeeper.enabled?(:connections_service, alert.product)
        send_to_connections_service
      end
      delivered_count = messages.each do |message|
        worker.perform_async(alert.id, message)
      end.length
      alert.touch(:delivered_at)
      delivered_count
    end

    private

    attr_accessor :alert, :connection, :formatter, :ids, :worker

    def messages
      @messages ||= formatter.format_messages(subjects)
    end

    def subjects
      @subjects ||= Alerts::Query.new(
        alert: alert,
        connection: connection,
        ids: ids
      ).run
    end

    def subjects_with_display_traits
      subjects.map do |subject|
        if alert.scope === 'account'
          subject.merge(displayTraits: account_display_traits(subject))
        else
          subject.merge(displayTraits: user_display_traits(subject))
        end
      end
    end

    def send_to_connections_service
      res = Faraday.post(
        ENV['CONNECTIONS_SERVICE_ADDR'] + '/actions/deliver',
        connection_service_payload,
        "Content-Type" => "application/json",
        "Authrorization" => "Basic #{ENV['CONNECTIONS_SERVICE_BASIC_AUTH_TOKEN']}"
      )
      if res.status != 200
        Rails.logger.error "failed to send subjects to connections service for Alert##{alert.id}"
      end
    end

    def connection_service_payload
      {
        alertId: alert.id,
        targetId: alert.target.id,
        connectionAuthorizationId: alert.target.connection_authorization.id,
        subjects: subjects_with_display_traits
      }.to_json
    end
  end
end
