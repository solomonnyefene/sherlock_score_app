namespace :migrate do
  desc "Migrate Activations to use ActivationSteps"
  task activation_steps: :environment do
    Activation.all.each do |activation|
      activation.steps.each do |step|
        activation.activation_steps.create!(filter: step)
      end
    end
  end

  desc "Move write key out of access token and into a field"
  task write_key: :environment do
    ConnectionAuthorization.where(integration: :segment, metadata: nil).each do |connection|
      connection.metadata = {}
      connection.metadata['write_key'] = connection.credentials['access_token']
      connection.save
    end
  end
end
