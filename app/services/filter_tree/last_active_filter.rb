module FilterTree
  class LastActiveFilter < FilterTree::Filter
    attr_reader :score_id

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

    def build_query
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      # FIXME: use the query layer here, but do it in a way that preserves the early_date_filter optimization
      @args << score_id
      %[
        SELECT group_id
        FROM (
          SELECT group_id, MIN(days_ago) AS days_ago
          FROM (
            SELECT user_id, #{today} - MAX(days_since_epoch) AS days_ago
            FROM user_event_scores_by_day
            WHERE profile_id = ?
              #{early_date_filter}
            GROUP BY user_id
          ) AS t
          INNER JOIN user_groups USING (user_id)
          WHERE user_id NOT IN (#{blacklisted_users})
          GROUP BY group_id
        ) AS t2
        WHERE days_ago #{where_sql}
      ]
    end

    def user_sql
      # FIXME: use the query layer here, but do it in a way that preserves the early_date_filter optimization
      @args << score_id
      %[
        SELECT user_id
        FROM (
          SELECT user_id, #{today} - MAX(days_since_epoch) AS days_ago
          FROM user_event_scores_by_day
          WHERE profile_id = ?
            #{early_date_filter}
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

    def early_date_filter
      return unless date_range.is_a?(FilterTree::Period::Preset)

      # In some cases, we can apply weaker versions of the date range filter
      # to the inner subquery for a performance boost. We want to include the
      # specified date range, along with all days up until today, since we need
      # to rule out users that were last active *later* than the specified date
      # range
      if date_range.preset == 'today'
        "AND days_since_epoch = #{today}"
      elsif date_range.preset == 'yesterday'
        "AND days_since_epoch >= #{today - 1}"
      end
    end
  end
end
