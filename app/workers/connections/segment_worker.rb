module Connections
  class SegmentWorker
    include Sidekiq::Worker
    include Enrichment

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

    def score_name
      @score_name ||= @result['score_name']
    end

    def send_user_traits
      requests = users.map do |user|
        user_traits(user)
      end

      grouped_requests = requests.each_slice(3).to_a
      responses = grouped_requests.map { |r| api.batch(r) }
    end

    def user_traits(user)
      {
        type: 'identify',
        userId: user['tracking_id'],
        traits: custom_attributes_for(score_name, user).merge('email' => user['email']).compact,
        context: {
          active: false,
        }
      }
    end

    def send_group_traits
      requests = groups.map do |group|
        group_traits(group)
      end

      grouped_requests = requests.each_slice(3).to_a
      responses = grouped_requests.map { |r| api.batch(r) }
    end

    def group_traits(group)
      {
        type: 'group',
        groupId: group['tracking_id'],
        userId: group['most_recent_customer_id'],
        traits: custom_attributes_for(score_name, group)
      }
    end

    def connection_authorization
      @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
    end
  end
end
