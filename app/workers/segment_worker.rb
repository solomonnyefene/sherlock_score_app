class SegmentWorker

  include Sidekiq::Worker

  attr_reader :result
  attr_reader :api

  def perform(result)
    @result = result
    @api = Providers::Segment.new(connection.credentials['access_token'])

    send_traits
  end

  private

  def segments
    result['segments']
  end

  def formatted_score_name
    @formatted_score_name ||= result['score_name'].parameterize.underscore
  end

  def send_traits
    segments.each do |segment|
      requests = people.map do |p|
        traits(
          user_id: p['id'],
          segment: segment['name'],
          score: p['new_score']
        )
      end

      api.batch(requests)
    end
  end

  def traits(user_id:, segment:, score:)
    {
      type: 'identify',
      userId: user_id,
      traits: {
        "sherlock_#{formatted_score_name}_segment" => segment,
        "sherlock_#{formatted_score_name}_score" => score
      }
    }
  end

  def connection
    @connection ||= Connection.find(result['connection_id'])
  end
end
