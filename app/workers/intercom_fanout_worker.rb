class IntercomFanoutWorker
  include Sidekiq::Worker

  def perform(result)
    @result = result

    log([
      'msg="Fanning out to users."',
      "result=#{result.to_json}",
      "users=#{users.to_json}",
      "score_name=#{score_name}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)

    users.each do |user|
      log([
        'msg="Fanning out to user."',
        "user=#{user.to_json}",
        "score_name=#{score_name}",
        "connection_authorization_id=#{connection_authorization_id}",
      ].join(' '), :info)

      IntercomUserUpdateWorker.perform_async(connection_authorization_id, {
        email: user['email'],
        custom_attributes: {
          "SherlockSegments_#{score_name}" => user['segments'].join(', '),
          "SherlockScore_#{score_name}" => user['score'] || 0
        }
      })
    end

    log([
      'msg="Fanning out to groups."',
      "result=#{result.to_json}",
      "groups=#{groups.to_json}",
      "score_name=#{score_name}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)

    groups.each do |group|
      log([
        'msg="Fanning out to group."',
        "group=#{group.to_json}",
        "score_name=#{score_name}",
        "connection_authorization_id=#{connection_authorization_id}",
      ].join(' '), :info)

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

  private

  def log(message, level = :error)
    Rails.logger.send(level, "#{self.class}: #{message}")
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
