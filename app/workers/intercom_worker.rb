class IntercomWorker

  include Sidekiq::Worker

  attr_reader :result

  def perform(result)
    @result = result
    fanout_requests
  end

  private

  def fanout_requests
    users.each do |user|
      user = {
        email: user['email'],
        custom_attributes: custom_attributes(
          segments: user['segments'].join(', '),
          score: user['score']
        )
      }

      IntercomRequestWorker.perform_async(connection_authorization_id, user)
    end
  end

  def custom_attributes(segments:, score:)
    Hash[
      "SherlockSegments_#{result['score_name'].titleize.gsub(/[[:space:]]/, '')}" => segments,
      "SherlockScore_#{result['score_name'].titleize.gsub(/[[:space:]]/, '')}" => score
    ]
  end

  def users
    result['users']
  end

  def score_name
    result['score_name']
  end

  def connection_authorization_id
    result['connection_authorization_id']
  end
end
