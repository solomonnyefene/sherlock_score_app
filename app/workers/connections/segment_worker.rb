module Connections
  class SegmentWorker
    include Sidekiq::Worker

    sidekiq_options queue: 'background'

    attr_reader :result, :api

    def perform(result)
      @result = result
      @api = Providers::Segment.new(connection_authorization.credentials['access_token'])

      send_user_traits
      send_group_traits
    end

    private

    def users
      result['users']
    end

    def groups
      result['groups'].select { |g| !g['score'].nil? }
    end

    def send_user_traits
      requests = users.map do |user|
        user_traits(
          user_id: user['tracking_id'],
          email: user['email'],
          segments: user['segments'].join(', '),
          score: (user['score'].to_f * 100).round(1)
        )
      end

      grouped_requests = requests.each_slice(3).to_a
      responses = grouped_requests.map { |r| api.batch(r) }
    end

    def user_traits(user_id:, email:, segments:, score:)
      {
        type: 'identify',
        userId: user_id,
        traits: Hash[
          "email" => email,
          "SherlockSegments_#{result['score_name'].titleize.gsub(/[[:space:]]/, '')}" => segments,
          "SherlockScore_#{result['score_name'].titleize.gsub(/[[:space:]]/, '')}" => score
        ].compact,
        context: {
          active: false,
        }
      }
    end

    def send_group_traits
      requests = groups.map do |group|
        group_traits(
          group_id: group['tracking_id'],
          user_id: group['most_recent_customer_id'],
          score: (group['score'] * 100).round(1),
          segments: group['segments'].join(', '),
        )
      end

      grouped_requests = requests.each_slice(3).to_a
      responses = grouped_requests.map { |r| api.batch(r) }
    end

    def group_traits(group_id:, user_id:, score:, segments:)
      {
        type: 'group',
        groupId: group_id,
        userId: user_id,
        traits: Hash[
          "SherlockSegments_#{result['score_name'].titleize.gsub(/[[:space:]]/, '')}" => segments,
          "SherlockScore_#{result['score_name'].titleize.gsub(/[[:space:]]/, '')}" => score
        ]
      }
    end

    def connection_authorization
      @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
    end
  end
end
