module Query
  class GroupTraits < ::Query::Query
    protected

    def defaults
      {
        # Only include rows where the trait name is equal to this
        name: nil,

        # Only include rows from the following group(s)
        group_id: nil,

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
          group_id: false,
          name: false,
          value: false
        }
      }
    end

    def select
      select = []

      select << 'trait_id AS id' if include?(:id)
      select << 'group_id AS name' if include?(:group_id)
      select << 'trait_name AS name' if include?(:name)
      select << 'last_value AS value' if include?(:value)

      select
    end

    def from
      # FIXME: avoid using the view here
      'group_traits_with_values'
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

      if @options[:group_id]
        where << "group_id #{is_in(@options[:group_id])}"
      end

      if @options[:matches]
        @args << @options[:matches]
        where << "LOWER(last_value) LIKE LOWER(CONCAT('%', ?, '%'))"
      end

      where
    end
  end
end
