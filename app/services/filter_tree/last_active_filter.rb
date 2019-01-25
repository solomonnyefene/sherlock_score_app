module FilterTree
  class LastActiveFilter < FilterTree::Filter
    attr_reader :db, :type, :score_id

    validates :type, format: { with: /\Alast_active\z/ }
    validates :score_id, presence: true, numericality: { only_integer: true }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @score_id = attrs[:scoreId]
    end

    def date_range_input
      return unless @date_range_input

      @date_range_input.merge(score_id: @score_id).compact
    end

    def to_h
      super.merge(scoreId: score_id).compact.with_indifferent_access
    end

    def to_sql
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      %[
        SELECT group_id
        FROM (
          SELECT group_id, MIN(days_ago) AS days_ago
          FROM (
            SELECT user_id, #{today} - MAX(days_since_epoch) AS days_ago
            FROM user_event_scores_by_day
            WHERE profile_id = #{db.escape(score_id)}
            GROUP BY user_id
          ) AS t
          INNER JOIN user_groups USING (user_id)
          WHERE user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) AS t2
        WHERE days_ago #{where_sql}
      ]
    end

    def user_sql
      %[
        SELECT user_id
        FROM (
          SELECT user_id, #{today} - MAX(days_since_epoch) AS days_ago
          FROM user_event_scores_by_day
          WHERE profile_id = #{db.escape(score_id)}
          GROUP BY user_id
        ) AS t
        WHERE days_ago #{where_sql}
      ]
    end

    private

    def where_sql
      return 'IS NOT NULL' if date_range.nil?

      date_range.to_sql
    end
  end
end
