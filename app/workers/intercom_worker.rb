class IntercomWorker

    include Sidekiq::Worker

    attr_reader :result

    def perform(result)
      @result = result
      fanout_requests
    end

    private

    def fanout_requests
      segments.each do |segment|
        segment['users'].reject { |u| u['email'].nil? }.each do |user|
          user = {
            email: user['email'],
            custom_attributes: custom_attributes(
              segment: segment['name'],
              score: user['new_score']
            )
          }

          IntercomRequestWorker.perform_async(connection.id, user)
        end
      end
    end

    def custom_attributes(segment:, score:)
      {
        "Sherlock #{score_name} Name" => segment,
        "Sherlock #{score_name} Score" => (score * 100).round(1)
      }
    end

    def segments
      result['segments']
    end

    def score_name
      result['score_name']
    end

    def connection
      @connection ||= Connection.find(result['connection_id'])
    end
  end
