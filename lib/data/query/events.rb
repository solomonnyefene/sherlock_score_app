module Query
  class Events < ::Query::Query
    protected

    def defaults
      {
        # Whether to filter out events that aren't part of the profile
        profile_only: false,

        # Profile ID to use when fetching event weights
        profile_id: nil,

        # Fields to include in the output
        include: {
          id: true,
          name: false,
          weight: false
        }
      }
    end

    def check
      super

      if @options[:profile_only] || include?(:weight)
        raise 'missing profile_id' unless @options[:profile_id]
      end
    end

    def select
      select = []

      select << 'events.id' if include?(:id)
      select << 'events.name' if include?(:name)
      select << 'event_weights.weight' if include?(:weight)

      select
    end

    def from
      'events'
    end

    def joins
      joins = []

      if include?(:weight)
        @args << @options[:profile_id]
        joins << 'LEFT JOIN event_weights ON event_weights.event_id = events.id AND event_weights.profile_id = ?'
      end

      joins
    end

    def where
      where = []

      where << 'event_weights.weight IS NOT NULL' if @options[:profile_only]

      where
    end
  end
end
