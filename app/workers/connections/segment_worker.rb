module Connections
  class SegmentWorker
    include Sidekiq::Worker
    include Enrichment

    sidekiq_options queue: 'ui'

    def perform(result)
      score_name = result['score_name']
      score_id = result['score_id']
      connection_history =
        ConnectionHistory.find(result['connection_history_id'])
      connection_authorization =
        ConnectionAuthorization.find(result['connection_authorization_id'])

      connection = connection_authorization.connections.where(score_id: score_id).first

      # Use the connection-level write key if it exists. Otherwise, default to the
      # authorization-level write key. Customers must request connection-level write keys
      # thought support at the time of writing this so only a handful of customers exercise this path.
      write_key = if connection.present? && connection.config && connection.config['write_key']
                    connection.config['write_key']
                  else
                    connection_authorization.metadata.dig("write_key")
                  end

      return unless write_key

      api =
        Providers::Segment.new(write_key)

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

      api.batch(user_requests, connection_history.id, "user")
      api.batch(group_requests.flatten, connection_history.id, "group")
    end
  end
end
