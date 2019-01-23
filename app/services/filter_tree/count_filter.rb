module FilterTree
  class CountFilter < FilterTree::ParticleFilter
    VALID_AMBITS = %w[total active].freeze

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

    def to_sql
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      ambit == 'total' ? total_users_sql : active_users_sql
    end

    def user_sql
      ''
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

    def lookback
      score&.lookback
    end

    def proper_scope
      if user_segment?
        errors.add(:base, 'Expression tree containing a "count" filter must have account scoping')
      end
    end

    def total_users_sql
      %[
        SELECT groups.id AS group_id
        FROM groups
        LEFT JOIN (
          SELECT group_id, COUNT(user_id) AS count
          FROM user_groups
          INNER JOIN profile_users USING (user_id)
          WHERE profile_id = #{db.escape(score_id)}
            AND user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) AS total_users ON group_id = groups.id
        WHERE IFNULL(count, 0) #{comparison_sql}
      ]
    end

    def active_users_sql
      %[
        SELECT groups.id AS group_id
        FROM groups
        LEFT JOIN (
          SELECT group_id, COUNT(DISTINCT user_id) AS count
          FROM user_groups
          INNER JOIN user_event_scores_by_day USING (user_id)
          WHERE profile_id = #{db.escape(score_id)}
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND days_since_epoch >= #{today} - #{db.escape(score.lookback)}
          GROUP BY group_id
        ) AS active_users ON group_id = groups.id
        WHERE IFNULL(count, 0) #{comparison_sql}
      ]
    end

    def comparison_sql
      case comparison_mode
      when 'equals'
        "= #{db.escape(comparison_string)}"
      when 'greater_than'
        "> #{db.escape(comparison_string)}"
      when 'less_than'
        "< #{db.escape(comparison_string)}"
      when 'greater_than_or_equal_to'
        ">= #{db.escape(comparison_string)}"
      when 'less_than_or_equal_to'
        "<= #{db.escape(comparison_string)}"
      when 'in_range'
        "BETWEEN #{db.escape(min)} AND #{db.escape(max)}"
      else
        '>= 0'
      end
    end
  end
end
