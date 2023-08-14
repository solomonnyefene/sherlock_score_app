# frozen_string_literal: true

# Public: A query object that returns all tracked users for the given
#         scoring profiles that have an email address.
class TrackedUserWithEmailQuery
  def initialize(query:, score_ids:)
    self.query = query
    self.score_ids = score_ids
  end

  # Public: Return all matching users for every scoring profile provided.
  #
  # Returns a Hash { email: String, tracking_id: String }
  def all
    all_users.select { |user| user[:email] }
  end

  private

    attr_accessor :query, :score_ids

    def all_users
      score_ids
        .map do |id|
          query
            .users(
              profile_id: id,
              profile_only: true,
              include: {
                id: true,
                email: true,
                group_tracking_id: true,
                group_name: true,
                group_id: true,
                tracking_id: true
              }
            )
            .all
            .map(&:symbolize_keys)
        end.flatten.compact.uniq
    end
end
