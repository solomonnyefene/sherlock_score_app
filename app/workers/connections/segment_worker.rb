module Connections
  class SegmentWorker
    include Sidekiq::Worker
    include Enrichment

    sidekiq_options queue: 'background'

    def perform(result)
      connection_authorization =
        ConnectionAuthorization.find(result['connection_authorization_id'])

      return unless connection_authorization.metadata['write_key']

      api =
        Providers::Segment.new(connection_authorization.metadata['write_key'])

      score_name = result['score_name']

      user_requests =
        result['users'].map do |user|
          {
            type: 'identify',
            userId: user['tracking_id'],
            traits:
              custom_attributes_for(score_name, user).merge(
                'email' => user['email']
              ).compact,
            context: { active: false }
          }
        end

      group_requests =
        result['groups'].map do |group|
          group['user_tracking_ids'].map do |user_tracking_id|
            {
              type: 'group',
              userId: user_tracking_id,
              groupId: group['tracking_id'],
              traits: custom_attributes_for(score_name, group)
            }
          end
        end

      api.batch(user_requests)
      api.batch(group_requests.flatten)
    end
  end
end
