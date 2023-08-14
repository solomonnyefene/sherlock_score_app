module FilterTree
  class EventFilter < FilterTree::Filter
    OCCURRENCES = %w(at_least at_most exactly).freeze

    OPERATORS = {
      at_least: ">=",
      at_most: "<=",
      exactly: "="
    }.freeze

    attr_reader :event, :frequency_occurrence, :frequency_value

    validates :frequency_occurrence, inclusion: {
      in: OCCURRENCES,
      message: "must be one of #{OCCURRENCES.map(&:inspect).join(', ')}"
    }, allow_nil: true
    validates :frequency_value, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
    validates :event, presence: true

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @event = attrs[:event]
      @frequency_occurrence = attrs[:frequencyOccurrence]
      @frequency_value = attrs[:frequencyValue]
    end

    def to_h
      super.merge(
        event: event,
        frequencyOccurrence: frequency_occurrence,
        frequencyValue: frequency_value
      ).compact.with_indifferent_access
    end

    def build_query
      user_segment? ? user_sql : account_sql
    end

    private

      def account_sql
        if !frequency_occurrence || (frequency_occurrence == "at_least" && frequency_value == 1)
          !negate ? groups_that_did_event : groups_that_did_not_do_event
        elsif frequency_occurrence == "equals" && frequency_value == 0
          !negate ? groups_that_did_not_do_event : groups_that_did_event
        elsif frequency_occurrence == "at_most" && frequency_value == 0
          !negate ? groups_that_did_not_do_event : groups_that_did_event
        else
          %[
          SELECT id AS group_id
          FROM `groups`
          LEFT JOIN (
            SELECT
              group_id,
              SUM(event_count) event_count
            FROM user_groups
            INNER JOIN (
              #{event_counts_by_user}
            ) matching_users USING (user_id)
            WHERE user_id NOT IN (#{blacklisted_users})
              #{user_in_profile}
            GROUP BY group_id
          ) matching_groups ON groups.id = matching_groups.group_id
          WHERE #{negate ? 'NOT' : ''} (
            IFNULL(event_count, 0) #{frequency_sql}
          )
        ]
        end
      end

      def user_sql
        if !frequency_occurrence || (frequency_occurrence == "at_least" && frequency_value == 1)
          !negate ? users_that_did_event : users_that_did_not_do_event
        elsif frequency_occurrence == "equals" && frequency_value == 0
          !negate ? users_that_did_not_do_event : users_that_did_event
        elsif frequency_occurrence == "at_most" && frequency_value == 0
          !negate ? users_that_did_not_do_event : users_that_did_event
        else
          %[
          SELECT id AS user_id
          FROM users
          LEFT JOIN (
            #{event_counts_by_user}
          ) matching_users ON users.id = matching_users.user_id
          WHERE #{negate ? 'NOT' : ''} (
            IFNULL(event_count, 0) #{frequency_sql}
          )
        ]
        end
      end

      def users_that_did_event
        @args << event
        %[
        SELECT DISTINCT user_id
        FROM #{event_counts_table}
        WHERE event_id = (SELECT id FROM events WHERE name = ?)
          #{date_range_sql}
      ]
      end

      def users_that_did_not_do_event
        "SELECT id AS user_id FROM users WHERE id NOT IN (#{users_that_did_event})"
      end

      def groups_that_did_event
        @args << event
        %[
        SELECT DISTINCT group_id
        FROM #{event_counts_table}
        INNER JOIN user_groups USING (user_id)
        WHERE event_id = (SELECT id FROM events WHERE name = ?)
          AND user_id NOT IN (#{blacklisted_users})
          #{user_in_profile}
          #{date_range_sql}
      ]
      end

      def groups_that_did_not_do_event
        "SELECT id AS group_id FROM `groups` WHERE id NOT IN (#{groups_that_did_event})"
      end

      def event_counts_by_user
        @args << event
        %[
        SELECT
          user_id,
          SUM(count) AS event_count
        FROM #{event_counts_table}
        WHERE event_id = (SELECT id FROM events WHERE name = ?)
          #{date_range_sql}
        GROUP BY user_id
      ]
      end

      def user_in_profile
        if profile_filter?
          @args << profile_id

          return %[
          AND user_id IN (
            SELECT user_id
            FROM profile_users
            WHERE profile_id = ?
          )
        ]
        end
      end

      def frequency_sql
        if frequency_occurrence && !(operator = OPERATORS[frequency_occurrence.to_sym]).nil?
          @args << frequency_value
          "#{operator} ?"
        else
          ">= 1"
        end
      end

      def event_counts_table
        if ever?
          "user_event_counts_all_time"
        else
          "user_event_counts_by_day"
        end
      end

      def date_range_sql
        return if ever?

        "AND (#{today} - days_since_epoch) #{date_range.to_sql}"
      end

      def ever?
        !date_range_input.present? || date_range_input[:preset] == "ever"
      end
  end
end
