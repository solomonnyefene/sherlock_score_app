module Connections
  class SegmentWorker
    include Sidekiq::Worker
    include Enrichment

    BATCH_SIZE = 3

    sidekiq_options queue: 'background'

    def perform(result)
      connection_authorization = ConnectionAuthorization.find(result['connection_authorization_id'])

      api = Providers::Segment.new(connection_authorization.credentials['access_token'])

      score_name = result['score_name']

      user_requests = result['users'].map { |user| user_request(score_name, user) }
      group_requests = result['groups'].map { |group| group_request(score_name, group) }

      batch(api, user_requests)
      batch(api, group_requests)
    end

    private

    def user_request(score_name, user)
      {
        type: 'identify',
        userId: user['tracking_id'],
        traits: custom_attributes_for(score_name, user).merge('email' => user['email']).compact,
        context: {
          active: false,
        }
      }
    end

    def group_request(score_name, group)
      {
        type: 'group',
        groupId: group['tracking_id'],
        traits: custom_attributes_for(score_name, group)
      }
    end

    def batch(api, requests)
      requests.each_slice(BATCH_SIZE).each { |slice| api.batch(slice) }
    end
  end
end
