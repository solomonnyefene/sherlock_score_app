module ReportingDB
  module ParticleQueries
    def group_trait_exists?(name)
      ::Query::Factory.new(self).traits(
        scope: :group,
        name: name,
        limit: 1
      ).any?
    end

    def traits
      %w[user group].flat_map do |scope|
        ::Query::Factory.new(self).traits(
          scope: scope,
          include: { id: true, name: true }
        ).map do |row|
          row['scope'] = scope
          row
        end
      end
    end

    def has_group_traits?
      ::Query::Factory.new(self).traits(
        scope: :group,
        limit: 1,
      ).any?
    end
  end
end
