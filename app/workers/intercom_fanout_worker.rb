class IntercomFanoutWorker
  include Sidekiq::Worker

  def perform(result)
    @result = result

    users.each do |user|
      IntercomUserUpdateWorker.perform_async(connection_authorization_id, {
        email: user['email'],
        custom_attributes: {
          "SherlockSegments_#{score_name}" => user['segments'].join(', '),
          "SherlockScore_#{score_name}" => user['score'] || 0
        }
      })
    end

    groups.each do |group|
      IntercomCompanyUpdateWorker.perform_async(connection_authorization_id, {
        company_id: group['name'],
        name: group['name'],
        custom_attributes: {
          "SherlockSegments_#{score_name}" => group['segments'].join(', '),
          "SherlockScore_#{score_name}" => group['score'] || 0
        }
      })
    end
  end

  def users
    @users ||= @result['users'].to_a
  end

  def groups
    @groups ||= @result['groups'].to_a
  end

  def score_name
    @score_name ||= @result['score_name'].titleize.gsub(/[[:space:]]+/, '')
  end

  def connection_authorization_id
    @result['connection_authorization_id']
  end
end
