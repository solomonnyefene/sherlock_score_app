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
      ::Query::Factory.new(self).events(
        lookback: -1, # include all time counts
        include: {
          id: true,
          name: true,
          count: true
        }
      ).all
    end
  end
end
