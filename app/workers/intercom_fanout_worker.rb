class IntercomFanoutWorker
  include Sidekiq::Worker

  def perform(result)
    @result = result

    users.each do |user|
      IntercomUpdateWorker.perform_async(connection_authorization_id, {
        email: user['email'],
        custom_attributes: {
          "SherlockSegments_#{score_name}" => user['segments'].join(', '),
          "SherlockScore_#{score_name}" => user['score'] || 0
        }
      })
    end
  end

  def users
    @users ||= @result['users'].to_a
  end

  def score_name
    @score_name ||= @result['score_name'].titleize.gsub(/[[:space:]]+/, '')
  end

  def connection_authorization_id
    @result['connection_authorization_id']
  end
end
