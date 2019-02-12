module FilterTree
  class CountFilter < FilterTree::ParticleFilter
    VALID_AMBITS = %w[total active].freeze

    OPERATORS = {
      equals: '=',
      greater_than: '>',
      less_than: '<',
      greater_than_or_equal_to: '>=',
      less_than_or_equal_to: '<='
    }.freeze

    attr_reader :db, :type, :score_id, :ambit

    validates :type, format: { with: /\Acount\z/ }
    validates :score_id, presence: true, numericality: { only_integer: true }
    validates :ambit, inclusion: {
      in: VALID_AMBITS,
      message: "must be one of #{VALID_AMBITS.map(&:inspect).join(', ')}"
    }
    validate :proper_scope

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @score_id = attrs[:scoreId]
      @ambit = attrs[:ambit]
    end

    def to_h
      super.merge(
        scoreId: score_id,
        ambit: ambit,
      ).compact.with_indifferent_access
    end

    private

    def score
      @score ||= Score.find_by(id: score_id)
    end

    def proper_scope
      if user_segment?
        errors.add(:base, 'Expression tree containing a "count" filter must have account scoping')
      end
    end

    def build_query
      if ambit == 'total'
        build_total_users_query
      else
        build_active_users_query
      end
    end

    def build_total_users_query
      @args << score_id
      %[
        SELECT groups.id AS group_id
        FROM groups
        LEFT JOIN (
          SELECT group_id, COUNT(user_id) AS count
          FROM user_groups
          INNER JOIN profile_users USING (user_id)
          WHERE profile_id = ?
            AND user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) AS total_users ON group_id = groups.id
        WHERE IFNULL(count, 0) #{comparison_sql}
      ]
    end

    def build_active_users_query
      @args << score_id
      @args << score.lookback
      %[
        SELECT groups.id AS group_id
        FROM groups
        LEFT JOIN (
          SELECT group_id, COUNT(DISTINCT user_id) AS count
          FROM user_groups
          INNER JOIN user_event_scores_by_day USING (user_id)
          WHERE profile_id = ?
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND days_since_epoch >= #{today} - ?
          GROUP BY group_id
        ) AS active_users ON group_id = groups.id
        WHERE IFNULL(count, 0) #{comparison_sql}
      ]
    end

    def comparison_sql
      if comparison_mode && !(operator = OPERATORS[comparison_mode.to_sym]).nil?
        @args << comparison_string
        "#{operator} ?"
      elsif comparison_mode == 'in_range'
        @args << min
        @args << max
        'BETWEEN ? AND ?'
      else
        '>= 0'
      end
    end
  end
end
