# Make an announcement to a Slack user.
#
# This class is used to broadcast announcement messages to all auth'd Slack users.
#
# For an example, see lib/tasks/slack_announcement.rake @ d67765f31acedf8324e67746d8c034fa755c4b99
#
class SlackAnnouncementWorker
  include Sidekiq::Worker

  def self.schedule(timestamp, connection_authorization_id, user_id, message)
    scheduled_jobs = Sidekiq::ScheduledSet.new.find do |worker|
      worker.klass == 'SlackAnnouncementWorker' && worker.args.first['user_id'] == user_id
    end

    if scheduled_jobs.present?
      Rails.logger.debug("Announcement is already scheduled!")
    else
      args = {
        connection_authorization_id: connection_authorization_id,
        user_id: user_id,
        message: message
      }

      Rails.logger.debug("Scheduling announcement for #{timestamp} (#{timestamp.to_i}): #{args.to_json}")

      self.perform_at(timestamp.to_f, args)
    end
  end

  def perform(args)
    connection_authorization_id = args['connection_authorization_id']
    user_id = args['user_id']
    message = args['message']

    auth = ConnectionAuthorization.find(connection_authorization_id)
    slack = Providers::Slack.new(auth.credentials)

    Rails.logger.debug("Sending announcement to user #{user_id}")

    loop do
      begin
        slack.marketing_im(user: user_id, message: message)
        break
      rescue Exception => e
        Rails.logger.warn("Failed to send announcement (#{e}). Trying again in 3 seconds..")
        sleep 3
        next
      end
    end
  end
end
