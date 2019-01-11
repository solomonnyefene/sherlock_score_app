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
      # FIXME: test me!
      # FIXME: blacklisted users should be excluded from the subquery
      # FIXME: groups with zero users aren't considered
      %[
        SELECT group_id
        FROM (
          SELECT group_id, COUNT(user_id) AS count
          FROM user_groups
          GROUP BY group_id
          HAVING count #{comparison_sql}
        ) AS total_users_query
      ]
    end

    def active_users_sql
      # FIXME: test me!
      # FIXME: blacklisted users should be excluded from the subquery
      # FIXME: groups with zero (active) users aren't considered
      %[
        SELECT group_id
        FROM (
          SELECT group_id, COUNT(DISTINCT(user_id)) AS count
          FROM user_groups
          INNER JOIN user_event_scores_by_day USING(user_id)
          WHERE profile_id = #{db.escape(score_id)}
            AND score > 0
            AND days_since_epoch >= #{today} - #{db.escape(score&.lookback || 7)}
            AND days_since_epoch < #{today}
          GROUP BY group_id
          HAVING count #{comparison_sql}
        ) AS active_users_query
      ]
    end

    def comparison_sql
      # FIXME: test me!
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
      when 'in'
        "IN (#{db.escape(comparison_items)})"
      else
        '>= 0'
      end
    end
  end
end
