class SlackAnnouncementWorker
  include Sidekiq::Worker

  def self.schedule(timestamp, connection_authorization_id, user_id, messages)
    scheduled_jobs = Sidekiq::ScheduledSet.new.find do |worker|
      worker.klass == 'SlackAnnouncementWorker' && worker.args.first['user_id'] == user_id
    end

    if scheduled_jobs.present?
      Rails.logger.debug("Announcement is already scheduled!")
    else
      Rails.logger.debug("Scheduling announcement to user #{user_id}..")

      self.perform_at(timestamp.to_f, {
        connection_authorization_id: connection_authorization_id,
        user_id: user_id,
        messages: messages
      })
    end
  end

  def perform(args)
    connection_authorization_id = args['connection_authorization_id']
    user_id = args['user_id']
    messages = args['messages']

    auth = ConnectionAuthorization.find(connection_authorization_id)
    slack = Providers::Slack.new(auth.credentials)

    Rails.logger.debug("Sending announcement to user #{user_id}")

    loop do
      begin
        slack.marketing_im(user: user_id, messages: messages)
        break
      rescue Exception => e
        Rails.logger.warn("Failed to send announcement (#{e}). Trying again in 3 seconds..")
        sleep 3
        next
      end
    end
  end
end
