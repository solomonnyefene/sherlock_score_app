namespace :targets do
  desc 'Migrate Alerts to Targets'
  task migrate: :environment do
    Alert.all.each do |alert|
      target = alert.build_target(
        connection_authorization: alert.connection_authorization,
        detail: {
          channel_id: alert.slack_channel_id
        },
        name: alert.channel
      )
      target.save
    end
  end
end
