module FilterTree
  class LastActiveFilter < FilterTree::Filter
    include ReportingDB::Snippets

    attr_reader :db, :type, :score_id

    validates :type, format: { with: /\Alast_active\z/ }
    validates :score_id, presence: true, numericality: { only_integer: true }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @score_id = attrs[:scoreId]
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
            SELECT user_id, MIN(days_ago) AS days_ago
            FROM user_event_profile_scores
            WHERE profile_id = #{db.escape(profile_id)}
            GROUP BY user_id
          ) AS t
          INNER JOIN user_groups USING (user_id)
          GROUP BY group_id
        ) AS t2
        WHERE days_ago #{date_range.to_sql}
      ].squish
    end

    def user_sql
      %[
        SELECT user_id
        FROM (
          SELECT user_id, MIN(days_ago) AS days_ago
          FROM user_event_profile_scores
          WHERE profile_id = #{db.escape(profile_id)}
          GROUP BY user_id
        ) AS t
        WHERE days_ago #{date_range.to_sql}
      ].squish
    end
  end
end
