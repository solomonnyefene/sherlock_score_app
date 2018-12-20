class SlackDailySummaryWorker
  include Sidekiq::Worker

  def perform(result)
    @result = result

    log_channel_count

    channels.each do |channel|
      log_channel(channel)

      response = slack.send_message(
        channel: channel['id'],
        text: "Good morning, friend! We have some updates on your Sherlock segments. #{user_segment_entrants} NEW users and #{account_segment_entrants} NEW accounts have entered a segment as of today.",
        attachments: [
          {
            fallback: 'Upgrade your Slack client to use messages like these.',
            color: '#E3E4E6',
            text: [
              user_segments_list,
              account_segments_list
            ].join("\n\n"),
            mrkdwn: true,
            mrkdwn_in: ['text'],
          },
          list_by_segment_button
        ]
      )

      if response.success?
        log_success(channel)
      else
        log_failure(channel, response)
      end
    end
  end

  private

  def log(message, level = :info)
    logger.send(level, "#{self.class}: #{message}")
  end

  def slack
    @slack ||= ::Providers::Slack::API.new(credentials)
  end

  def connection_authorization_id
    @connection_authorization_id ||= @result['connection_authorization_id']
  end

  def connection_authorization
    @connection_authorization ||= ConnectionAuthorization.find(
      connection_authorization_id
    )
  end

  def credentials
    @credentials ||= connection_authorization&.credentials
  end

  def config
    @config ||= @result['config'].to_h
  end

  def channels
    @channels ||= config['channels'].to_a
  end

  def log_channel_count
    log([
      'msg="Fanning out to channels."',
      "result=#{@result.to_json}",
      "channels=#{channels.length}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)
  end

  def log_channel(channel)
    log([
      'msg="Fanning out to channel."',
      "channel=#{channel.to_json}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '))
  end

  def log_success(channel)
    log([
      'msg="Slack message sent successfully."',
      "channel=#{channel.to_json}",
      "connection_authorization_id=#{connection_authorization_id}",
    ].join(' '), :info)
  end

  def log_failure(channel, response)
    log([
      'msg="Slack message unsuccessful. Rescheduling."',
      "channel=#{channel.to_json}",
      "connection_authorization_id=#{connection_authorization_id}",
      "status=#{response.status}",
      "body=#{response.body}",
    ].join(' '), :error)
  end

  # diffs: [
  #   {
  #     segment_id: 123,
  #     segment_kind: 'custom',
  #     dropped: [],
  #     joined: []
  #   }
  # ]
  def account_segments
    @new_account_segments ||= @result['diffs'].map do |diff|
      segment = Segment.find_by(id: diff['segment_id'])

      if segment&.account_scoped?
        diff.symbolize_keys.merge(name: segment.name)
      end
    end.compact
  end

  def account_segment_entrants
    @account_segment_entrants ||= account_segments.reduce(0) do |memo, diff|
      memo + diff[:joined].to_a.count
    end
  end

  def user_segments
    @new_user_segments ||= @result['diffs'].map do |diff|
      segment = Segment.find_by(id: diff['segment_id'])

      if segment&.user_scoped?
        diff.symbolize_keys.merge(name: segment.name)
      end
    end.compact
  end

  def user_segment_entrants
    @user_segment_entrants ||= user_segments.reduce(0) do |memo, diff|
      memo + diff[:joined].to_a.count
    end
  end

  def user_segments_list
    return '' unless user_segments.any?

    user_segments.reduce("*User segments*\n") do |memo, diff|
      memo + "_#{diff[:name]}_ #{diff[:joined].to_a.count} new users"
    end
  end

  def account_segments_list
    return '' unless account_segments.any?

    account_segments.reduce("*Account segments*\n") do |memo, diff|
      memo + "_#{diff[:name]}_ #{diff[:joined].to_a.count} new accounts"
    end
  end

  def list_by_segment_button
    {
      fallback: 'Upgrade your Slack client to use messages like these.',
      color: '#E3E4E6',
      callback_id: 'segment_entrants_index',
      attachment_type: 'default',
      text: 'Want to know more about these users?',
      actions: [
        {
          name: 'list',
          text: 'List by segment',
          type: 'button',
          value: "#{@result['score_id']}"
        }
      ]
    }
  end
end
