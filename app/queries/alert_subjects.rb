# Public: A query object that returns the users or accounts that match
#         the given Alert trigger.
class AlertSubjects
  # Public: Initialize the query object ready to perform the operation.
  #
  #         There are parameters to allow us to modify the window that
  #         we perform the query on. The default is to retrieve records
  #         that matched between the last time an alert was sent and
  #         now.
  #
  # alert      - An Alert instance that contains the logic for the query.
  # end_time   - A timestamp for the end of the period to use for the query.
  # start_time - A timestamp for the start of the period to use for the query.
  #
  # Return instance of AlertSubjects
  def initialize(alert:, end_time: nil, start_time: nil)
    self.alert = alert
    self.end_time = end_time || Time.zone.now
    self.start_time = start_time || alert.delivered_at || 0
  end

  def all
    query_connection do |connection|
      ids = frequency_class.new(alert, connection, end_time, start_time).subjects
      return example_subjects if ids.empty?

      Alerts::Query.new(
        alert: alert,
        connection: connection,
        ids: ids
      ).run
    end
  end

  private

    attr_accessor :alert, :end_time, :start_time

    delegate :product, to: :alert
    delegate :query, to: :product
    delegate :query_connection, to: :product
    delegate :scope, to: :alert

    def display_traits
      @display_traits ||= begin

                            alert_traits = alert.display_traits || alert.default_display_traits
                            default_traits = alert_traits.select { |t| !t.starts_with?("#{scope}_trait") }
                            scoped_traits = alert_traits.select { |t| t.starts_with?("#{scope}_trait") }
                            [default_traits, scoped_traits.map { |t| traits_by_id[t.to_sym] }].flatten
                          end
      end

    def example_subjects
      if alert.scope == "user"
        segments = alert.score.segments&.user&.last&.id&.to_s
        EXAMPLE_USERS.map do |example|
          user = {}
          example.default = "Unknown"
          traits.each do |trait|
            user[trait] = example[trait]
          end
          user[:segments] = segments if traits.include?(:segments)
          user[:group_url] = "#{ENV['APP_ROOT']}/scores/#{alert.score.id}/accounts/2"
          user[:url] = "#{ENV['APP_ROOT']}/scores/#{alert.score.id}/users/#{user[:id]}"
          user
        end
      else
        EXAMPLE_ACCOUNTS.map do |example|
          example[:url] = "#{ENV['APP_ROOT']}/scores/#{alert.score.id}/accounts/1"
          example
        end
      end
    end

    def frequency_class
      klasses[alert.frequency.to_sym]
    end

    def klasses
      {
        daily: Alerts::DailyFrequency,
        realtime: Alerts::RealtimeFrequency
      }
    end

    def traits
      @traits ||= [:display_name, :id, :score_change, *display_traits.map(&:to_sym)]
    end

    def traits_by_id
      @traits ||= begin
                    traits = {}
                    query do |q|
                      q.traits(include: { id: true, name: true }, scope: scope).all.each do |trait|
                        next unless trait
                        traits["#{scope}_trait_#{trait['id']}".to_sym] = trait["name"]
                      end
                    end
                    traits
                  end
    end

    EXAMPLE_USERS = [
      {
        activation_rate: 1.0,
        adoption_rate_overall: 0.5,
        adoption_rate_recent: 0.3,
        display_name: "Example user 1",
        email: "abc@example.com",
        first_seen: 7.days.ago.to_i * 1000,
        group_name: "Example account",
        id: 1,
        last_seen: 1,
        owner_email: "owner@example.com",
        score: 0.235,
        score_change: 0.111
      },
      {
        activation_rate: 1.0,
        display_name: "Example user 2",
        email: "def@example.com",
        group_name: "Example account",
        id: 2,
        score: 0.375,
        score_change: 0.03
      },
      {
        activation_rate: 1.0,
        display_name: "Example user 3",
        email: "xyz@example.com",
        group_name: "Example account",
        id: 3,
        score: 0.45,
        score_change: -0.5
      },
    ].freeze

    EXAMPLE_ACCOUNTS = [
      {
        activation_rate: 1.0,
        active_users: 3,
        contact_email: "user@example.com",
        display_name: "Example account 1",
        id: 1,
        owner_email: "owner@example.com",
        score: 0.235,
        score_change: 0.111,
        total_users: 5
      },
      {
        activation_rate: 1.0,
        active_users: 12,
        contact_email: "user@example.com",
        display_name: "Example account 2",
        id: 2,
        score: 0.375,
        score_change: 0.03,
        total_users: 18
      },
      {
        activation_rate: 1.0,
        active_users: 1,
        contact_email: "user@example.com",
        display_name: "Example account 3",
        id: 3,
        score: 0.45,
        score_change: -0.5,
        total_users: 1
      },
    ].freeze
end
