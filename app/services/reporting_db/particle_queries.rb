module ReportingDB
  # Methods in the ParticleQueries module pertain to querying information about
  # particles, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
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
      query('SELECT * FROM group_traits LIMIT 1').to_a.any?
    rescue Mysql2::Error => e
      if e.error_number == 1146 # Table doesn't exist
        false
      else
        raise
      end
    end

    def events
      query(%[
        SELECT id, name
        FROM events
        WHERE name IS NOT NULL;
      ].squish).to_a
    end

    private

    def name_for_particle(table, id_or_name)
      query(%[
        SELECT name
        FROM #{table}
        WHERE id = ? OR name = ?
      ].squish, id_or_name, id_or_name).first.try(:[], 'name')
    end

    def id_for_particle(table, id_or_name)
      query(%[
        SELECT id
        FROM #{table}
        WHERE id = ? OR name = ?
      ].squish, id_or_name, id_or_name).first.try(:[], 'id')
    end
  end
end
