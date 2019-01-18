class SlackDailySummaryWorker
  include Sidekiq::Worker

  def perform(result)
    @result = result

    log_channel_count

    ReportingDB::Connection.for_product(product) do |db|
      channels.each do |channel|
        log_channel(channel)

        entry_counts = segments.each_with_object({}) do |segment, memo|
          history = segment.history(db, :yesterday)
          entry_count = history.count { |row| row[:event] == :entry }
          memo[segment.id] = entry_count
        end

        segments_with_new_entrants = segments.select { |s| entry_counts[s.id] > 0 }

        user_segments, account_segments = segments_with_new_entrants.partition(&:user_scoped?)

        user_segment_entrants = user_segments.map { |s| entry_counts[s.id] }.sum
        account_segment_entrants = user_segments.map { |s| entry_counts[s.id] }.sum

        user_segment_list = user_segments.map do |segment|
          count = entry_counts[segment.id]
          "_#{segment.name}_: #{count} new #{'user'.pluralize(count)}"
        end

        account_segment_list = user_segments.map do |segment|
          count = entry_counts[segment.id]
          "_#{segment.name}_: #{count} new #{'account'.pluralize(count)}"
        end

        attachments = []

        if user_segment_list.present? || account_segment_list.present?
          if user_segment_list.present?
            attachments << {
              fallback: 'Upgrade your Slack client to use messages like these.',
              color: '#E3E4E6',
              text: (['*User segments*'] + user_segment_list).join("\n"),
              mrkdwn: true,
              mrkdwn_in: ['text'],
            }
          end

          if account_segment_list.present?
            attachments << {
              fallback: 'Upgrade your Slack client to use messages like these.',
              color: '#E3E4E6',
              text: (['*Account segments*'] + account_segment_list).join("\n"),
              mrkdwn: true,
              mrkdwn_in: ['text'],
            }
          end

          attachments << {
            fallback: 'Upgrade your Slack client to use messages like these.',
            color: '#E3E4E6',
            callback_id: 'segment_entrants_index',
            attachment_type: 'default',
            text: 'Want to know more about these segments? type `/sherlock segments new` or click the button below:',
            mrkdwn: true,
            mrkdwn_in: ['text'],
            actions: [
              {
                name: 'list',
                text: 'List by segment',
                type: 'button',
                value: "#{score.id}"
              }
            ]
          }
        end

        response = slack.send_message(
          channel: channel['id'],
          text: [
            'Good morning, friend!',
            'We have some updates on your Sherlock segments.',
            "#{user_segment_entrants} NEW #{'user'.pluralize(user_segment_entrants)}",
            'and',
            "#{account_segment_entrants} NEW #{'account'.pluralize(account_segment_entrants)}",
            'entered a segment yesterday.'
          ].join(' '),
          attachments: attachments.to_json
        )

        if response.success? && response.body[:ok]
          log_success(channel)
        else
          log_failure(channel, response)
        end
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

  def score
    @score ||= Score.find_by(id: @result['score_id'])
  end

  def product
    score.product
  end

  def segments
    score.segments.for_lookback(score.lookback)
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
end
