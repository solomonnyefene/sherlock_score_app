class SalesforceAccountUpdateWorker
  include Sidekiq::Worker
  DEFAULT_LEVEL = :info

  sidekiq_options queue: 'background'

  attr_reader :params

  # @param {hash}    params
  # @param {integer} params.connection_authorization_id
  # @param {?string} params.id_trait_value
  # @param {array}   params.segments
  # @param {?number} params.score
  def perform(params = {})
    @params = params.symbolize_keys

    return logfmt(msg: 'No group ID trait value') if id_trait_value.nil?

    logfmt(msg: 'Fetching accounts by group ID from Salesforce…')
    response = salesforce.accounts_by_group_id(id_trait_value)

    if !response.success?
      return logfmt(
        level: :error,
        msg: 'Error fetching accounts by group ID',
        id_trait_value: id_trait_value,
        status: response.status,
        response: response.body.to_json,
      )
    elsif response.body['records'].empty?
      return logfmt(
        level: :error,
        msg: 'No accounts found matching this group ID',
        id_trait_value: id_trait_value,
        status: response.status,
        response: response.body.to_json,
      )
    else
      logfmt(
        msg: 'Successfully fetched accounts by group ID',
        id_trait_value: id_trait_value,
        status: response.status,
        response: response.body.to_json,
      )
    end

    response.body['records'].each do |account|
      logfmt(msg: 'Updating account…', account: account.to_json)

      response = api.update_account(
        id: account['Id'],
        segments: segments,
        score: score
      )

      if response.success?
        logfmt(
          msg: 'Successfully updated Salesforce account.',
          status: response.status,
          body: response.body.to_json,
          account: account.to_json
        )
      else
        logfmt(
          level: :error,
          msg: 'Unable to update Salesforce account.',
          status: response.status,
          body: response.body.to_json,
          account: account.to_json
        )
      end
    end
  end

  private

  def connection_authorization_id
    @connection_authorization_id ||= @params[:connection_authorization_id]
  end

  def id_trait_value
    @id_trait_value ||= @params[:id_trait_value]
  end

  def segments
    @segments ||= @params[:segments]
  end

  def score
    @score ||= (@params[:score].to_f * 100).round(1)
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(connection_authorization_id)
  end

  def salesforce
    @salesforce ||= SalesforceRestApi.new(
      url: connection_authorization.metadata['urls']['rest'],
      access_token: connection_authorization.credentials['access_token'],
    )
  end

  def default_log_params
    { worker: self.class.name, params: @params.to_json }
  end

  def logfmt(level: DEFAULT_LEVEL, **pairs)
    messages = default_log_params.merge(pairs).map do |key, value|
      "#{key}=#{value.inspect}"
    end

    logger.send(level, messages.join(' '))
  end
end
