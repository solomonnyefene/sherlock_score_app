module FilterTree
  class EventFilter < FilterTree::ParticleFilter
    OCCURRENCES = %w(at_least at_most exactly).freeze

    attr_reader :event_input, :frequency_occurrence, :frequency_value

    validates :type, format: { with: /\Aevent\z/ }
    validates :frequency_occurrence, inclusion: {
      in: OCCURRENCES,
      message: "must be one of #{OCCURRENCES.map(&:inspect).join(', ')}"
    }, allow_nil: true
    validates :frequency_value, numericality: {
      only_integer: true,
      greater_than_or_equal_to: 0
    }, allow_nil: true
    validate :event_exists

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @event_input = attrs[:event]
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

    def to_sql
      meth = "#{scope}_sql"
      send(meth)
    end

    def event
      @event ||= @db.id_for_event(@event_input) if @event_input
    end

    private

    def account_sql
      %[
        SELECT id AS group_id
        FROM groups
        LEFT JOIN (
          SELECT DISTINCT group_id
          FROM user_groups
          LEFT JOIN (
            SELECT
              user_id,
              SUM(count) event_count
            FROM #{event_counts_table}
            WHERE event_id = #{db.escape(event)}
              AND #{date_range_sql}
            GROUP BY user_id
          ) matching_users USING (user_id)
          WHERE IFNULL(event_count, 0) #{frequency_sql}
        ) matching_groups ON groups.id = matching_groups.group_id
        WHERE matching_groups.group_id IS #{negate ? '' : 'NOT'} NULL
      ].squish
    end

    def user_sql
      %[
        SELECT id AS user_id
        FROM users
        LEFT JOIN (
          SELECT
            user_id,
            SUM(count) AS event_count
          FROM #{event_counts_table}
          WHERE event_id = #{db.escape(event)}
            AND #{date_range_sql}
          GROUP BY user_id
        ) matching_users ON users.id = matching_users.user_id
        WHERE #{negate ? '' : 'NOT'} (
          IFNULL(event_count, 0) #{frequency_sql}
        )
      ].squish
    end

    def frequency_sql
      case frequency_occurrence
      when 'at_least' then ">= #{db.escape(frequency_value)}"
      when 'at_most' then "<= #{db.escape(frequency_value)}"
      when 'exactly' then "= #{db.escape(frequency_value)}"
      else
        '>= 1'
      end
    end

    def event_exists
      if !event_input.present?
        errors.add(:event, 'can\'t be blank')
      elsif !event.present?
        errors.add(:event, "not found: #{event_input.inspect}")
      end
    end

    def event_counts_table
      if ever?
        "user_event_counts_all_time"
      else
        "user_event_counts"
      end
    end

    def date_range_sql
      return '1=1' if ever?

      date_range.to_sql
    end

    def ever?
      date_range_input.present? && date_range_input[:preset] == 'ever'
    end
  end
end
