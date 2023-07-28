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
    def initialize(refreshed_at:, alert:, connection:, formatter:, ids:, worker:)
      self.refreshed_at = refreshed_at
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
      Logging::ApiLogger.log(channel: 'DeliveryManager', direction: 'up', payload: "Not PROVIDED", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil,  response:"")

      alert.action_histories.create(payload: messages, subject_ids: ids) if ids.any?
      
        home_feed = HomeFeed.new(product_id: alert.product_id)
        puts "THESE ARE MESSAGES #{messages.inspect}"
        delivered_count = messages.each do |message|
            if message[:subject_id].present?
              connection.query(%[
                INSERT IGNORE INTO target_executions(created_at, updated_at, refreshed_at, alert_id, target_id, parent_subject_id, subject_id, scope, status)
                VALUES (?,?,?,?,?,?,?,?,?)
              ], refreshed_at, refreshed_at, refreshed_at, alert.id, alert.target.id, message[:parent_subject_id].presence, message[:subject_id], alert.scope == "account" ? "group" : alert.scope, worker.execution_status)
            end
            home_feed.create({ subject_id: message[:subject_id] || message[:id], subject_name: message[:display_name], scope: alert.scope == "account" ? "group" : alert.scope , channel_id: alert.id, channel_type: "alert", channel_name: alert.name, naration: "has triggered the action", type: "alert"}) if message[:subject_id].present?
            worker.new.perform(alert.id, message, refreshed_at, message[:subject_id] || message[:id])
          end.length  
          alert.touch(:delivered_at)
          delivered_count
      
    end

    attr_accessor :alert, :connection, :formatter, :ids, :worker, :refreshed_at
    private

    

    def messages
      puts "Subjects #{subjects.inspect}"
      @messages ||= formatter.format_messages(subjects).compact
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
  end
end
