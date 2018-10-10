module ReportingDB
  # Methods in the ParticleQueries module pertain to querying information about
  # particles, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module ParticleQueries
    def event_exists?(id_or_name)
      id_for_event(id_or_name).present?
    end

    def trait_exists?(id_or_name)
      id_for_trait(id_or_name).present?
    end

    def group_trait_exists?(id_or_name)
      query(%[
        SELECT id
        FROM #{table}
        WHERE id = ? OR name = ? AND scope = "group"
      ].squish, id_or_name, id_or_name).first.try(:[], 'id')
    end

    def id_for_event(id_or_name)
      id_for_particle('events', id_or_name)
    end

    def id_for_trait(id_or_name)
      id_for_particle('traits', id_or_name)
    end

    def traits
      query('SELECT * FROM traits').to_a
    end

    def has_group_traits?
      query('SELECT * FROM traits WHERE scope="group" LIMIT 1').to_a.any?
    end

    def events
      query(%[
        SELECT id, name
        FROM events
        WHERE name IS NOT NULL;
      ].squish).to_a
    end

    private

    def id_for_particle(table, id_or_name)
      query(%[
        SELECT id
        FROM #{table}
        WHERE id = ? OR name = ?
      ].squish, id_or_name, id_or_name).first.try(:[], 'id')
    end
  end
end
