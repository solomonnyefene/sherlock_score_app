module ReportingDB
  module ParticleQueries
    def group_trait_exists?(name)
      ::Query::Factory.new(self).traits(
        scope: :group,
        name: name,
        limit: 1
      ).any?
    end

    def has_group_traits?
      ::Query::Factory.new(self).traits(
        scope: :group,
        limit: 1,
      ).any?
    end
  end
end
