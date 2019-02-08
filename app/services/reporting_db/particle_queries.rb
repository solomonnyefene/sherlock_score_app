module ReportingDB
  module ParticleQueries
    def group_trait_exists?(id_or_name)
      !id_for_group_trait(id_or_name).nil?
    end

    def id_for_event(id_or_name)
      id_for_particle('events', id_or_name)
    end

    def id_for_user_trait(id_or_name)
      id_for_particle('user_traits', id_or_name)
    end

    def id_for_group_trait(id_or_name)
      id_for_particle('group_traits', id_or_name)
    end

    def name_for_event(id_or_name)
      name_for_particle('events', id_or_name)
    end

    def name_for_user_trait(id_or_name)
      name_for_particle('user_traits', id_or_name)
    end

    def name_for_group_trait(id_or_name)
      name_for_particle('group_traits', id_or_name)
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

    private

    def name_for_particle(table, id_or_name)
      # FIXME: what if a particle name is an integer that clashes with an existing ID?
      query(%[
        SELECT name
        FROM #{table}
        WHERE id = ? OR name = ?
      ], id_or_name, id_or_name).first.try(:[], 'name')
    end

    def id_for_particle(table, id_or_name)
      # FIXME: what if a particle name is an integer that clashes with an existing ID?
      query(%[
        SELECT id
        FROM #{table}
        WHERE id = ? OR name = ?
      ], id_or_name, id_or_name).first.try(:[], 'id')
    end
  end
end
