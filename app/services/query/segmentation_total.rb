module Query
  class SegmentationTotal < ::Query::Query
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
      if @options[:active]
        ["COUNT(DISTINCT (CASE WHEN (calculations.score > 0 || calculations.last_seen = #{today}) THEN trait_values.value END))"]
      else
        ["COUNT(DISTINCT trait_values.value)"]
      end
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
  end
end
