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
      if negate
        %[
          SELECT id as group_id
          FROM groups
          WHERE id NOT IN (
            SELECT DISTINCT(group_id)
            FROM #{event_counts_table} uec
            JOIN user_groups ug ON uec.user_id = ug.user_id
            WHERE event_id = #{db.escape(event)}
            #{date_range_with_ever}
            #{frequency_sql}
          )
        ].squish
      else
        %[
          SELECT DISTINCT(group_id)
          FROM #{event_counts_table} uec
          JOIN user_groups ug ON uec.user_id = ug.user_id
          WHERE event_id = #{db.escape(event)}
          #{date_range_with_ever}
          #{frequency_sql}
        ].squish
      end
    end

    def user_sql
      if negate
        %[
          SELECT id as user_id
          FROM users
          WHERE id NOT IN (
            SELECT DISTINCT(user_id)
            FROM #{event_counts_table}
            WHERE event_id = #{db.escape(event)}
            #{date_range_with_ever}
            #{frequency_sql}
          )
        ].squish
      else
        %[
          SELECT DISTINCT(user_id)
          FROM #{event_counts_table}
          WHERE event_id = #{db.escape(event)}
          #{date_range_with_ever}
          #{frequency_sql}
        ].squish
      end
    end

    def frequency_sql
      case frequency_occurrence
      when 'at_least' then "AND count >= #{db.escape(frequency_value)}"
      when 'at_most' then "AND count <= #{db.escape(frequency_value)}"
      when 'exactly' then "AND count = #{db.escape(frequency_value)}"
      else
        'AND count >= 1'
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

    def date_range_with_ever
      if ever?
        ""
      else
        date_range&.to_sql
      end
    end

    def ever?
      date_range_input.present? && date_range_input[:preset] == 'ever'
    end
  end
end
