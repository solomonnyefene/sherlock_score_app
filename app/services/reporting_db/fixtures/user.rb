module ReportingDB
  module Fixtures
    class User
      attr_reader :tracking_id, :id

      def initialize(factory, tracking_id, id = nil)
        @factory = factory
        @tracking_id = tracking_id
        @id = @factory.intern(:users, :tracking_id, tracking_id, id)
      end

      def traits(traits)
        @factory.traits(:user, @id, traits)
        self
      end

      def events_by_day(events)
        return self if events.empty?

        today = @factory.db.today

        rows = events.each.map do |name, occurrences|
          event_id = @factory.event(name).id

          Array.wrap(occurrences).flat_map do |days_ago|
            unless days_ago.is_a?(Integer) && days_ago <= 0
              raise 'invalid event occurrence: expected relative days (int <= 0)', ArgumentError
            end

            "(#{@id}, #{event_id}, #{today + days_ago}, 1)"
          end
        end

        @factory.db.query(%[
          INSERT INTO user_event_counts_by_day (user_id, event_id, days_since_epoch, count)
          VALUES #{rows.join(', ')}
          ON DUPLICATE KEY UPDATE count = count + VALUES(count)
        ])

        self
      end

      def events_all_time(events)
        return self if events.empty?

        rows = events.each.map do |name, count|
          event_id = @factory.event(name).id

          "(#{@id}, #{event_id}, #{count})"
        end

        @factory.db.query(%[
          INSERT INTO user_event_counts_all_time (user_id, event_id, count)
          VALUES #{rows.join(', ')}
          ON DUPLICATE KEY UPDATE count = count + VALUES(count)
        ])

        self
      end

      def blacklist
        @factory.insert(:user_blacklist, {user_id: id})
        self
      end

      def profiles(*profiles)
        rows = profiles.map { |profile| {user_id: @id, profile_id: @factory.profile(profile).id} }
        @factory.insert(:profile_users, *rows)
        self
      end

      def segment(profile, segment_id)
        @factory.insert(:segment_current_users, {user_id: @id, segment_id: segment_id, profile_id: @factory.profile(profile).id})
        self
      end

      def previous_segment(profile, segment_id)
        @factory.insert(:segment_previous_users, {user_id: @id, segment_id: segment_id, profile_id: @factory.profile(profile).id})
        self
      end

      def group(group)
        @factory.insert(:user_groups, {user_id: @id, group_id: @factory.group(group).id})
        self
      end

      def score(profile, score:, raw_score: 0, score_yesterday: 0.0, score_last_period: 0.0, score_change: 0.0)
        @factory.insert(:user_calculations, {
          profile_id: @factory.profile(profile).id,
          user_id: @id,
          raw_score: raw_score,
          score: score,
          score_yesterday: score_yesterday,
          score_last_period: score_last_period,
          score_change: score_change,
        })
        self
      end

      def score_over_time(profile, *over_time)
        today = @factory.db.today

        rows = over_time.map do |row|
          days_ago = row[:days_ago]
          unless days_ago.is_a?(Integer) && days_ago <= 0
            raise 'invalid score over time: expected relative days_ago (int <= 0)', ArgumentError
          end

          {
            profile_id: @factory.profile(profile).id,
            user_id: @id,
            days_since_epoch: today + row[:days_ago],
            raw_score: row[:raw_score] || 0,
            score: row[:score] || 0
          }
        end

        @factory.insert(:user_calculations_over_time, *rows)
        self
      end
    end
  end
end
