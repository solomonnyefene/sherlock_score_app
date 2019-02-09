module ReportingDB
  module TraitQueries
    include Snippets

    def user_trait_values(trait_name, search)
      ::Query::Factory.new(self).traits(
        scope: :user,
        distinct: true,
        name: trait_name,
        matches: search,
        include: {
          value: true
        },
        limit: 10
      ).pluck('value')
    end

    def group_trait_values(trait_name, search)
      ::Query::Factory.new(self).traits(
        scope: :group,
        distinct: true,
        name: trait_name,
        matches: search,
        include: {
          value: true
        },
        limit: 10
      ).pluck('value')
    end

    def traits_for_group(group_id)
      ::Query::Factory.new(self).group_traits(
        distinct: true,
        group_id: group_id,
        include: {
          name: true,
          value: true
        }
      ).map do |row|
        # FIXME: don't use camelCase
        row['lastValue'] = row.delete('value')
        row
      end
    end

    def traits_for_user(user_id)
      ::Query::Factory.new(self).user_traits(
        distinct: true,
        user_id: user_id,
        include: {
          name: true,
          value: true
        }
      ).all
    end
  end
end
