class IntercomFanoutWorker
  include Sidekiq::Worker

  def perform(result)
    @result = result
    log_user_count

    users.each do |user|
      log_user(user)

      IntercomUserUpdateWorker.perform_async(connection_authorization_id, {
        email: user['email'],
        custom_attributes: {
          "SherlockSegments_#{score_name}" => user['segments'].join(', '),
          "SherlockScore_#{score_name}" => (user['score'].to_f * 100).round(1)
        }
      })
    end

    log_group_count

    groups.each do |group|
      log_group(group)

      IntercomCompanyUpdateWorker.perform_async(connection_authorization_id, {
        name: group['name'],
        custom_attributes: {
          "SherlockSegments_#{score_name}" => group['segments'].join(', '),
          "SherlockScore_#{score_name}" => (group['score'].to_f * 100).round(1)
        }
      })
    end
  end

  private

  def log(message, level = :error)
    logger.send(level, "#{self.class}: #{message}")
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

  def log_user_count
    log([
      'msg="Fanning out to users."',
      "result=#{@result.to_json}",
      "users=#{users.length}",
      "score_name=#{score_name}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)
  end

  def log_user(user)
    log([
      'msg="Fanning out to user."',
      "user=#{user.to_json}",
      "score_name=#{score_name}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)
  end

  def log_group_count
    log([
      'msg="Fanning out to groups."',
      "result=#{@result.to_json}",
      "groups=#{groups.length}",
      "score_name=#{score_name}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)
  end

  def log_group(group)
    log([
      'msg="Fanning out to group."',
      "group=#{group.to_json}",
      "score_name=#{score_name}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)
  end
end
