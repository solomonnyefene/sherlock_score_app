namespace :targets do
  desc 'Migrate Alerts to Targets'
  task migrate: :environment do
    Alert.all.each do |alert|
      target = alert.target || alert.build_target(name: alert.channel)

      connection =
        target.connection_authorization ||
        alert.connection_authorization ||
        alert.product.connection_authorizations.where(integration: alert.channel).first

      target.connection_authorization = connection

      if alert.channel == 'slack'
        target.detail = {
          channel_id: alert.slack_channel_id,
          key: alert.frequency
        }
      end

      target.save
    end
  end
end
