namespace :slack_announcement do
  desc 'Send an alerts feature announcement to authorized Slack accounts'
  task alerts: :environment do |_task|
    ANNOUNCEMENTS = [
      ">“I am the most incurably lazy devil that ever stood in shoe leather.”\n>― Sherlock Holmes, _A Study in Scarlet_\nFeeling lazy? Lucky for you, Alerts are here! <https://www.sherlockscore.com/product-engagement-alerts/|Learn how to get product engagement insights delivered to you right in Slack> :sparkles:",
      ">“My mind rebels at stagnation, give me problems, give me work!”\n>― Sherlock Holmes, _The Sign of Four_\n<https://www.sherlockscore.com/product-engagement-alerts/|Learn how Sherlock Alerts can help you get to work!> :muscle: These realtime insights come to you in Slack so you can focus on the business of doing business.",
      ">“How often have I said to you that when you have eliminated the impossible, whatever remains, however improbable, must be the truth?”\n>― Sherlock Holmes, _The Sign of Four_\nGet to the truth of the matter with our newest feature, Sherlock Alerts. <https://www.sherlockscore.com/product-engagement-alerts/|Learn more about these fully customizable alerts,> which will send realtime product engagement insights to your team right here in Slack. It’s elementary!"
    ]

    slack_users do |_, auth, member|
      member_id = member['id']

      # these peeps already received theirs
      next if member['tz'] == 'America/Los_Angeles'

      tz = ActiveSupport::TimeZone.new(member['tz'])
      now = tz.now

      Rails.logger.debug("User has timezone #{member['tz']}, where it's currently #{now}")

      # deliver at 2:21pm
      timestamp = tz.now.change(hour: 14, min: 21)
      if timestamp < now
        timestamp += 1.day
      end

      SlackAnnouncementWorker.schedule(timestamp, auth.id, member_id, ANNOUNCEMENTS.sample)
    end
  end

  private

  def slack_users(&block)
    ConnectionAuthorization.slack.each do |auth|
      next unless auth.product && auth.account
      account = auth.account

      next unless account&.subscription&.in_good_standing?

      # skip an internal team linked to the old kissmetrics.com Slack account
      next if account.id == 243

      Rails.logger.debug("Checking Slack authorization linked to account #{account.id}")

      slack = Providers::Slack.new(auth.credentials)

      response = slack.fetch_users
      unless response.success? && response.body.ok
        Rails.logger.debug("Account #{account.id} has bad auth: #{response.body.to_json}")
        next
      end

      members = response.body.members.reject do |member|
        member['deleted'] || member['is_bot'] ||
          member['is_restricted'] || member['is_ultra_restricted'] ||
          member['id'] == 'USLACKBOT'
      end

      Rails.logger.debug("Account #{account.id} has #{members.length} total Slack members")

      members.each do |member|
        email = member['profile']['email']

        next unless email && User.find_by(email: email)

        Rails.logger.debug("Found Slack user registered with our app (#{member['id']} => #{email})")

        yield account, auth, member
      end
    end
  end
end
