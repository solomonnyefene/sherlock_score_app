class SegmentWorker

  include Sidekiq::Worker

  attr_reader :result, :api

  def perform(result)
    @result = result
    @api = Providers::Segment.new(connection_authorization.credentials['access_token'])

    send_traits
  end

  private

  def users
    result['users']
  end

  def send_traits
    requests = users.map do |user|
      traits(
        user_id: user['id'],
        email: user['email'],
        segments: user['segments'].join(', '),
        score: user['score']
      )
    end

    grouped_requests = requests.each_slice(3).to_a
    responses = grouped_requests.map { |r| api.batch(r) }
  end

  def traits(user_id:, email:, segments:, score:)
    {
      type: 'identify',
      userId: user_id,
      traits: {
        email: email,
        'Sherlock Segments' => segments,
        'Sherlock Score' => score
      }
    }
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(result['connection_authorization_id'])
  end
end
