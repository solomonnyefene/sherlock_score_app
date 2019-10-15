module Query
  class Segmentation < ::Query::Query
    protected

    def defaults
      {
        # A required scope, either 'user' or 'group'
        scope: nil,

        # Trait id
        trait_id: nil,

        # Score id
        profile_id: nil,

        # Only active users or accounts
        active: false,

        # Filter by segment
        segment_id: nil,

        # Top n results
        limit: 9,
      }
    end

    def check
      super

      raise 'missing scope' unless scope
      raise "invalid scope: #{scope}" unless %i[user group].include?(scope)
      raise 'missing trait id' unless @options[:trait_id]

      if @options[:segment_id] || @options[:active]
        raise 'missing score id' unless @options[:profile_id]
      end
    end

    def select
      select = []

      select << "trait_values.value AS value"
      select << "trait_values.id AS id"
      select << occurrence_select
      select << "false AS others"

      select
    end

    def from
      "#{scope}_traits"
    end

    def joins
      joins = []

      joins << "INNER JOIN #{scope}_trait_values ON #{scope}_trait_values.trait_id = #{from}.id"
      joins << "INNER JOIN trait_values ON trait_values.id = last_value_id"

      if @options[:active]
        @args << @options[:profile_id]
        joins << %(
          LEFT JOIN #{scope}_calculations calculations
            ON calculations.#{scope}_id = #{scope}_trait_values.#{scope}_id
            AND calculations.profile_id = ?
        )
      end

      joins
    end

    def where
      where = []

      @args << @options[:trait_id]
      where << "#{scope}_traits.id = ?"
      where << 'value IS NOT NULL'
      where << 'value != ""'

      if @options[:segment_id]
        @args << @options[:segment_id]
        @args << @options[:profile_id]

        where << %[
          #{scope}_trait_values.#{scope}_id IN (
            SELECT #{scope}_id
            FROM segment_current_#{scope}s
            WHERE segment_id = ? AND profile_id = ?
          )
        ]
      end

      where
    end

    def group
      ["trait_values.id, trait_values.value"]
    end

    def order
      ["occurrence DESC"]
    end

    def limit
      @options[:limit]
    end

    def union
      [%[
        SELECT
          'All others' AS value,
          0 AS id,
          CAST(IFNULL(SUM(rest.occurrence), 0) AS UNSIGNED) AS occurrence,
          true AS others
        FROM (
          SELECT #{occurrence_select}
          FROM #{from}
          #{joins.join(' ')}
          WHERE #{where.join(' AND ')}
          GROUP BY #{group.join(', ')}
          ORDER BY #{order.join(', ')}
          LIMIT #{limit}, 18446744073709551615
        ) as rest
      ]]
    end

    private

    def scope
      @scope ||= begin
        scope = @options[:scope] ? @options[:scope].to_sym : nil
        if scope == :account
          scope = :group
        end
        scope
      end
    end

    def occurrence_select
      object = if @options[:active]
                 "SUM(CASE WHEN calculations.score > 0 || calculations.last_seen = #{today} THEN 1 ELSE 0 END)"
               else
                 'count(trait_values.value)'
               end

      %[
        CAST(IFNULL(#{object}, 0) AS UNSIGNED) AS occurrence
      ]
    end
  end
end
