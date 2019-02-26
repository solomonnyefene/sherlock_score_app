namespace :salesforce do
  desc 'Sync fields'
  task sync_fields: :environment do |_|
    ConnectionAuthorization.salesforce.find_in_batches do |batch|
      batch.each do |connection_authorization|
        Rails.logger.debug("Syncing Salesforce fields for #{connection_authorization.id}")
        Connections::SalesforceProfilesWorker.perform_async(connection_authorization.id)
      end
    end
  end
end
