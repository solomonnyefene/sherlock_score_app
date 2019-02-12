module ReportingDB
  module ParticleQueries
    def group_trait_exists?(name)
      query('SELECT id FROM group_traits WHERE name = ?', name).any?
    end

    def traits
      query(%[
        SELECT id, name, "user" scope FROM user_traits
        UNION ALL
        SELECT id, name, "group" scope FROM group_traits
      ]).to_a
    end

    def has_group_traits?
      query('SELECT id FROM group_traits LIMIT 1').any?
    end

    def events
      query(%[
        SELECT
        id,
        name,
        IFNULL(SUM(count), 0) AS count
        FROM events
        LEFT JOIN user_event_counts_all_time
        ON events.id = user_event_counts_all_time.event_id
        GROUP BY id
      ]).to_a
    end
  end
end
