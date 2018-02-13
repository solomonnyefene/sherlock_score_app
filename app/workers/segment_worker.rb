class SegmentWorker

  include Sidekiq::Worker

  attr_reader :result, :api

  def perform(result)
    @result = result
    @api = Providers::Segment.new(connection_authorization.credentials['access_token'])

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
      requests = segment['users'].reject { |u| u['email'].nil? }.map do |user|
        traits(
          user_id: user['id'],
          email: user['email'],
          segment: segment['name'],
          score: user['new_score']
        )
      end

      api.batch(requests)
    end
  end

  def traits(user_id:, email:, segment:, score:)
    {
      type: 'identify',
      userId: user_id,
      traits: {
        email: email,
        "sherlock_#{formatted_score_name}_segment" => segment,
        "sherlock_#{formatted_score_name}_score" => (score * 100).round(1)
      }
    }
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
  end
end
