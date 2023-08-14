# The segment refresher is responsible for calculating which subjects
# (users/groups) are currently in a segment.
#
# Each segment has a an associated filter for matching users/groups. This refresher
# finds users/groups that match the filter and inserts them into the
# `segment_current_{users,groups}` tables.
#
module Refreshers
  class Segment
    HOME_FEED_MESSAGES = {
       "Red Hot 🔥": { naration: "'s score has increased by", type: "red_hot" },
        "Ice Cold ❄️": { naration:  "'s score has decreased by", type: "ice_cold" },
       "✨ New accounts":  { naration: "has been added to", type: "new" },
       "Activated accounts":  { naration: "has become fully activated", type: "full_activation" },
       "Activated users":  { naration: "has become fully activated", type: "full_activation" },
       "❄️ Ice cold accounts":  { naration: "s score has decreased by", type: "ice_cold" },
       "🔥 Red hot accounts":  { naration: "s score has increased by", type: "red_hot" },
        "🚨 Recently inactive":  { naration: "has been marked as inactive", type: "inactive" },
        "✨ New users":  { naration: "has been added to", type: "new" },
        "🔥 Red hot":  { naration: "'s score has increased by", type: "red_hot" },
        "❄️ Ice cold": { naration:  "'s score has decreased by", type: "ice_code" },
    }.with_indifferent_access
    def initialize(segment, connection)
      @segment = segment
      @connection = connection
      @filter_tree = segment.filter_tree
      @subject = segment.scope == "account" ? "group" : "user"
      @segment_id = @segment.id
      @profile_id = @segment.score_id
    end

    def refresh
      raise RuntimeError, "Segment is invalid: #{@segment.errors.full_messages.join(', ')}" unless @segment.valid?

      delete_current_subjects
      refresh_current_subjects
      populate_home_feed
      @segment.update(refreshed_at: Time.now)
    end

    private

      def delete_current_subjects
        @connection.query(%[
        DELETE FROM segment_current_#{@subject}s
        WHERE profile_id = ?
        AND segment_id = ?
      ], @profile_id, @segment_id)
      end

      def populate_home_feed
        return unless HOME_FEED_MESSAGES.keys.include?(@segment.name)

        home_feed = HomeFeed.new(product_id:  @segment.product_id)
        subjects = @connection.query(%[
        select * from segment_current_#{@subject}s
        where
        segment_id = ? and  profile_id = ? and segment_current_#{@subject}s.#{@subject}_id not in (select subject_id from home_feeds where channel_id = ? and channel_type = 'segment')
      ], @segment.id,  @profile_id, @segment.id)
        enriched_subjects = Segments::Query.new(segment: @segment, connection: @connection,  ids: subjects.collect { |s| s["#{@subject}_id"] }.uniq).run
        enriched_subjects.each do |subj|
          home_feed.create({ subject_id: subj[:id], subject_name: subj[:display_name], value: subj[:score_change_1d], activation: subj[:activation_rate], engagement: subj[:score],   scope: @segment.scope == "account" ? "group" : @segment.scope , channel_id: @segment.id, channel_type: "segment", channel_name: @segment.name,  naration: HOME_FEED_MESSAGES[@segment.name][:naration], type: HOME_FEED_MESSAGES[@segment.name][:type] }) if subj[:id].present?
        end
      end

      def refresh_current_subjects
        @connection.query(%[
        INSERT IGNORE INTO segment_current_#{@subject}s
        (segment_id, #{@subject}_id, profile_id)
          SELECT ?, #{@subject}_id, ?
          FROM (#{@filter_tree.sql}) subjects
      ], @segment_id, @profile_id, *@filter_tree.args)
      end
  end
end
