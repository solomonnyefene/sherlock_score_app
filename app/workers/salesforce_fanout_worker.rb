class SalesforceFanoutWorker
  include Sidekiq::Worker
  DEFAULT_LEVEL = :info

  def perform(result)
    @result = result

    logfmt(msg: 'Fanning out to Salesforce users…', user_count: users.length)

    users.each do |user|
      logfmt(msg: 'Delegating contact to worker…', user: user.to_json)

      SalesforceUserUpdateWorker.perform_async(update_params_for(user))
    end

    logfmt(msg: 'Fanning out to Salesforce accounts…', group_count: groups.length)

    groups.each do |group|
      logfmt(msg: 'Delegating account to worker…', group: group.to_json)

      SalesforceAccountUpdateWorker.perform_async(update_params_for(group))
    end
  end

  private

  def update_params_for(record)
    record.merge(connection_authorization_id: connection_authorization_id)
  end

  def users
    @users ||= @result['users']
  end

  def groups
    @groups ||= @result['groups']
  end

  def connection_authorization_id
    @connection_authorization_id ||= @result['connection_authorization_id']
  end

  def default_log_params
    { results: @results.to_json , worker: self.class.name }
  end

  def logfmt(level: DEFAULT_LEVEL, **pairs)
    messages = default_log_params.merge(pairs).map do |key, value|
      "#{key}=#{value.inspect}"
    end

    logger.send(level, messages.join(' '))
  end
end
