class IntercomFanoutWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'background'

  def perform(result)
    @result = result
    log_user_count

    users.each do |user|
      log_user(user)
      companies = companies_for_user(user)

      # skip users without an email address
      next if user['email'].nil?

      IntercomUserUpdateWorker.perform_async(connection_authorization_id, {
        email: user['email'],
        custom_attributes: custom_attributes_for(user),
        companies: companies.any? ? companies : nil
      }.compact)
    end
  end

  private

  def companies_for_user(user)
    user_groups = (user['group_id'] || user['groups']).to_s.split(',')

    user_groups.each_with_object([]) do |group_id, memo|
      group = groups_by_id[group_id.to_i]

      if group
        memo.push({
          company_id: group['id_trait_value'],
          name: group['name'],
          custom_attributes: custom_attributes_for(group)
        })
      end
    end
  end

  def groups_by_id
    @groups_by_id ||= groups.each_with_object({}) do |group, memo|
      memo[group['id'].to_i] = group
    end
  end

  def custom_attributes_for(subject)
    {
      "SherlockSegments_#{score_name}" => subject['segments'].join(', '),
      "SherlockScore_#{score_name}" => (subject['score'].to_f * 100).round(1)
    }
  end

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
end
