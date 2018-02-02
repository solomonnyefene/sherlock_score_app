class SlackResponseWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'sherlock'

  attr_reader :slack
  attr_reader :response

  def perform(response)
    # Get the message type.
    type = Providers::Slack::Messages::Base.parse_message_type(response)

    # Init the class for that message type.
    klass = "Providers::Slack::Messages::#{type.camelize}".safe_constantize
    return unless klass

    responder = klass.new(payload: response)
    responder.handle_response
  end

  private

  def daily_response
    case action_value
      when 'list_by_segment'
        list_by_segment
      else
        puts "Unknown action."
    end
  end

  def segment_by_trait_response
    puts action_value
    changed =  query.as_json.select do |user|
      user['old_score'] != user['new_score']
    end

    left, right = changed.each_slice( (changed.size/2.0).round ).to_a

    left_fields = left.each_with_index.map do |user, i|
      {
        value: "*#{i + 1}.* #{ user['email'] } (#{ (user['new_score'] * 100.0).round(1) })",
        short: true
      }
    end

    right_fields = right.each_with_index.map do |user, i|
      {
        value: "*#{i + 1 + left.length}.* #{ user['email'] } (#{ (user['new_score'] * 100.0).round(1) })",
        short: true
      }
    end

    interweaved = left_fields.zip(right_fields).flatten.compact

    slack_response = slack.respond_with_url(
      response['response_url'][6..-1],
    {
      "response_type": "ephemeral",
      "replace_original": true,
      text: "Let's investigate, <@#{response['user']['id']}>!",
      attachments: [{
          "fallback": "Here are today's *most engaged* users.",
          "title": "Here are today's *most engaged* users.",
          "color": "#62C19F",
          "attachment_type": "default",
          mrkdwn_in: ["fields"],
          "fields": interweaved
      }]
    })
    puts slack_response
  end

  def list_by_segment
    slack_response = slack.send_ephemeral_message({
      channel: response['channel']['id'],
      user: response['user']['id'],
      text: "Let's investigate, <@#{response['user']['id']}>!",
      attachments: Oj.generate([{
          "fallback": "Which segment do you want a list of people for?",
          "title": "Which segment do you want a list of people for?",
          "callback_id": "segment_by_trait:#{score_id}",
          "color": "#F4F4F4",
          "attachment_type": "default",
          "actions": [
              {
                  "name": "inactive",
                  "text": "Inactive",
                  "type": "button",
                  "value": "inactive"
              },
              {
                  "name": "least_engaged",
                  "text": "Least Engaged",
                  "type": "button",
                  "value": "least_engaged"
              },
              {
                  "name": "passive",
                  "text": "Passive",
                  "type": "button",
                  "value": "passive"
              },
              {
                "name": "engaged",
                "text": "Engaged",
                "type": "button",
                "value": "engaged"
            },
            {
              "name": "most_engaged",
              "text": "Most Engaged",
              "type": "button",
              "value": "most_engaged"
          },
          ]
      }])
    })
    puts slack_response
  end

  def type
    response['callback_id'].split(':').first
  end

  def score_id
    response['callback_id'].split(':').second
  end

  def action_value
    response['actions'][0]['value']
  end

  def connection
    @connection ||= Connection.where(product_id: score.product_id, provider: 'slack').first
  end

  def connection_config
    @connection_config ||= ConnectionConfig.where(score_id: score.id, connection_id: connection.id).first
  end

  def score
    @score = Score.find(score_id)
  end

  def response_url
    response['response_url']
  end

  def db
    @db ||= ReportingDB::Connection.new(product.reporting_database)
  end


  def threshold
    @threshold ||= db.query(%[
      SELECT threshold
      FROM #{db_name}.score_thresholds
      WHERE score_thresholds.duration = ?;
    ].squish, lookback).as_json.first['threshold']
  end

  def product
    @product ||= Product.find(score.product_id)
  end

  def lookback
    @lookback ||= score.lookback_in_days
  end

  def query
    db.query(%[
      SELECT
        scores.user_id as id,
        utrv.last_value as email,
        scores.old as old_score,
        scores.new as new_score
      FROM (
        SELECT
          uec.user_id as user_id,
          LEAST(SUM(
            CASE
              WHEN uec.days_ago > 0
              THEN uec.score
              ELSE 0
            END
          ) / #{threshold}, 1) as old,
          LEAST(SUM(
            CASE
              WHEN uec.days_ago < #{lookback}
              THEN uec.score
              ELSE 0
            END
          ) / #{threshold}, 1) as new
        FROM #{db_name}.user_event_scores uec
        WHERE uec.days_ago <= #{lookback}
        GROUP BY uec.user_id
      ) scores
      JOIN #{db_name}.user_traits_resolved_values utrv
        ON utrv.user_id = scores.user_id
          AND utrv.trait_name = 'email'
      WHERE scores.new > .75
      ORDER BY new_score DESC
    ].squish)
  end

  def db_name
    product.reporting_database
  end

end
