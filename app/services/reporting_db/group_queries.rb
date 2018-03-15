module ReportingDB
  module GroupQueries
    # Returns the name, score, and names for all accounts.
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.groups(lookback: 7)
    # => [
    #      {
    #        "id" => 41046455,
    #        "name" => "Space Pencil",
    #        "created_at" => 1234567,
    #        "score" => 1.0,
    #        "score_7d_ago" => .550,
    #        "active_users" => 4,
    #        "total_users" => 8,
    #        "active_user_percentage" => .500
    #        ...
    #      },
    #      ...
    #    ]
    # ```
    # TODO Change the trait_name value to use the global setting.
    def groups(lookback: 7, by: 'score', order:'DESC', limit: 50, offset: 0)
      query(%[
        SELECT
          scores.group_id as id,
          scores.score_today as score,
          scores.score_#{lookback}d_ago,
          scores.active_users,
          scores.total_users,
          (scores.active_users / scores.total_users) as active_user_percentage,
          gtrv.last_value as name,
          g.created_at as created_at
        FROM current_group_score_trends_#{lookback}d as scores
        LEFT JOIN groups g ON g.id = scores.group_id
        LEFT JOIN group_traits_resolved_values gtrv
          ON gtrv.group_id = scores.group_id
          AND gtrv.trait_name = 'name'
        ORDER BY #{escape(by)} #{order}, name DESC
        LIMIT ?
        OFFSET ?
      ].squish, limit, offset).to_a
    end

    def count_groups
      query(%[
        SELECT COUNT(id)
        FROM groups
      ].squish).first.values.first
    end
  end
end
