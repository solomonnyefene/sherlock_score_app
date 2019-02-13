module FilterTree
  class CountFilter < FilterTree::ComparisonFilter
    attr_reader :score_id, :ambit

    validates :score_id, presence: true, numericality: { only_integer: true }
    validates :ambit, inclusion: { in: %w[total active], message: 'must be one of "total", "active"' }
    validates :scope, inclusion: { in: %w[account], message: 'must be "account"' }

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
        WHERE IFNULL(count, 0) #{comparison_sql || '>= 0'}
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
        WHERE IFNULL(count, 0) #{comparison_sql || '>= 0'}
      ]
    end
  end
end
