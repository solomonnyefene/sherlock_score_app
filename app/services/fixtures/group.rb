module Fixtures
  class Group
    attr_reader :tracking_id, :id

    def initialize(factory, tracking_id, id = nil)
      @factory = factory
      @tracking_id = tracking_id
      @id = @factory.intern(:groups, :tracking_id, tracking_id, id)
    end

    def traits(traits)
      @factory.traits(:group, @id, traits)
      self
    end

    def blacklist
      @factory.insert(:group_blacklist, {group_id: id})
      self
    end

    def users(*users)
      rows = users.map { |user| {group_id: @id, user_id: @factory.user(user).id} }
      @factory.insert(:user_groups, *rows)
      self
    end

    def segment(profile, segment_id)
      @factory.insert(:segment_current_groups, {group_id: @id, segment_id: segment_id, profile_id: @factory.profile(profile).id})
      self
    end

    def previous_segment(profile, segment_id)
      @factory.insert(:segment_previous_groups, {group_id: @id, segment_id: segment_id, profile_id: @factory.profile(profile).id})
      self
    end

    def calculations(profile, **calculations)
      if calculations[:last_seen]
        # for convenience, let last_seen be a relative offset to today
        calculations[:last_seen] += today
      end

      @factory.insert(:group_calculations, {
        profile_id: @factory.profile(profile).id,
        group_id: @id,
        **calculations
      })
      self
    end

    def calculations_over_time(profile, *calculations_by_day)
      rows = calculations_by_day.map do |row|
        days_ago = row[:days_ago]
        unless days_ago.is_a?(Integer) && days_ago <= 0
          raise 'invalid score over time: expected relative days_ago (int <= 0)', ArgumentError
        end

        {
          profile_id: @factory.profile(profile).id,
          group_id: @id,
          days_since_epoch: today + row[:days_ago],
          raw_score: row[:raw_score] || 0,
          score: row[:score] || 0,
          active: row[:active] || false
        }
      end

      @factory.insert(:group_calculations_over_time, *rows)
      self
    end

    private

    def today
      # the number of days since epoch (1970-01-01) in the specified timezone
      @today ||= Time.utc(*@factory.timezone.now.to_a).to_i / 86_400
    end
  end
end
