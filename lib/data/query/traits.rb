module Query
  class Traits < ::Query::Query
    protected

    def defaults
      {
        # A required scope, either 'user' or 'group'
        scope: nil,

        # Only include rows where the trait name is equal to this
        name: nil,

        # Only include rows from the following users/groups (depending on the scope)
        id: nil,

        # Only include rows where the trait value contains the following (case-insensitive)
        matches: nil,

        # Optional pagination options
        limit: nil,
        offset: nil,

        # Whether to select distinct rows
        distinct: false,

        # Fields to include in the output
        include: {
          id: true,
          user_id: false,
          group_id: false,
          name: false,
          value: false
        }
      }
    end

    def check
      super

      raise 'missing scope' unless scope
      raise "invalid scope: #{scope}" unless %i[user group].include?(scope)
    end

    def scope
      @scope ||= begin
        scope = @options[:scope] ? @options[:scope].to_sym : nil
        if scope == :account
          scope = :group
        end
        scope
      end
    end

    def select
      select = []

      select << 'trait_id AS id' if include?(:id)

      select << 'user_id AS name' if include?(:user_id)
      select << 'group_id AS name' if include?(:group_id)

      select << 'trait_name AS name' if include?(:name)
      select << 'last_value AS value' if include?(:value)

      select
    end

    def from
      # FIXME: avoid using the views here
      "#{scope}_traits_with_values"
    end

    def joins
      joins = []

      joins
    end

    def where
      where = []

      if @options[:name]
        @args << @options[:name]
        where << 'trait_name = ?'
      end

      if @options[:id]
        where << "#{scope}_id #{is_in(@options[:id])}"
      end

      if @options[:matches]
        @args << @options[:matches]
        where << "LOWER(last_value) LIKE LOWER(CONCAT('%', ?, '%'))"
      end

      where
    end
  end
end
