class SegmentWorker

    include Sidekiq::Worker

    attr_reader :result, :api

    def perform(result)
      @result = result
      @api = Providers::Intercom.new(connection.credentials['access_token'])

      update_users
    end

    private

    def segments
      result['segments']
    end

    def score_name
      result['score_name']
    end

    def send_traits
      segments.each do |segment|
        requests = segment['users'].reject { |u| u['email'].nil? }.map do |user|
          traits(
            user_id: user['id'],
            email: user['email'],
            segment: segment['name'],
            score: user['new_score']
          )
        end

        api.update_user(requests)
      end
    end

    def custom_attributes(segment:, score:)
      {
        "Sherlock #{score_name} Name" => segment,
        "Sherlock #{score_name} Score" => (score * 100).round(1)
      }
    end

    def connection
      @connection ||= Connection.find(result['connection_id'])
    end
  end
