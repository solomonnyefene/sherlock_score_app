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
          include: {
            # Fields to include in the output
            id: true,
            user_id: false,
            group_id: false,
            name: false,
            value: false,
            data_type: false
          }
        }
      end

      def check
        super

        raise "missing scope" unless scope
        raise "invalid scope: #{scope}" unless %i[user group].include?(scope)
      end

      def select
        "SELECTING WITH DATA TYPE #{ include?(:data_type)}"
        select = []

        select << "#{from}.id" if include?(:id)

        select << "user_id" if include?(:user_id) && scope == :user
        select << "group_id" if include?(:group_id) && scope == :group

        select << "name" if include?(:name)
        select << "#{from}.data_type" if include?(:data_type)
        select << "value" if include?(:value)
        select << "'#{scope}' as scope" if scope

        select
      end

      def from
        "#{scope}_traits"
      end

      def joins
        joins = []

        if include?(:user_id, :group_id, :value) || options?(:matches)
          joins <<
            "INNER JOIN #{scope}_trait_values ON #{
            scope
          }_trait_values.trait_id = #{from}.id"
          joins << "INNER JOIN trait_values ON trait_values.id = last_value_id"
        end

        joins
      end

      def where
        where = []

        if @options[:name]
          @args << @options[:name]
          where << "name = ?"
        end

        where << "#{scope}_id #{is_in(@options[:id])}" if @options[:id]

        if @options[:matches]
          @args << @options[:matches]
          where << "LOWER(value) LIKE LOWER(CONCAT('%', ?, '%'))"
        end

        where
      end

      def order
        order = []
        if @options[:order_by]
          order <<
            "#{@options[:order_by]} #{@options[:order_direction] || 'DESC'}"
        end
        order
      end

    private

      def scope
        @scope ||=
          begin
            scope = @options[:scope] ? @options[:scope].to_sym : nil
            scope = :group if scope == :account
            scope
          end
      end
  end
end
