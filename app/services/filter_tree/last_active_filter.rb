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
        SELECT DISTINCT(group_id)
        FROM user_event_profile_scores
        LEFT JOIN user_groups USING (user_id)
        WHERE profile_id = #{db.escape(score_id)}
        AND #{date_range.to_sql}
        GROUP BY group_id
      ].squish
    end

    def user_sql
      %[
        SELECT DISTINCT(user_id)
        FROM user_event_profile_scores
        WHERE profile_id = #{db.escape(profile_id)}
        AND #{date_range.to_sql}
      ].squish
    end
  end
end
