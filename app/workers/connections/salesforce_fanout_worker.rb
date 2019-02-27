module Connections
  class SalesforceFanoutWorker
    include Sidekiq::Worker

    def perform(result)
      result.symbolize_keys!

      @connection_authorization = ConnectionAuthorization.find(result[:connection_authorization_id])

      sync_fields

      result[:users].each do |user|
        Connections::SalesforceUserUpdateWorker.perform_async(update_params_for(user))
      end

      result[:groups].each do |group|
        Connections::SalesforceAccountUpdateWorker.perform_async(update_params_for(group))
      end
    end

    private

    def sync_fields
      # We need to create the necessary Salesforce fields..
      response = api.create_fields
      unless response.success?
        raise "Failed to sync Salesforce fields for ##{@connection_authorization.id}: #{response.body.to_json}"
      end

      # Try to make the fields visibile in all Salesforce profiles. Not all Salesforce users are able to do
      # this, so just warn rather than fail if this doesn't work
      api.update_profiles do |response|
        if response.success?
          results = response.body['Envelope']['Body']['updateMetadataResponse']['result']
          results.each do |result|
            if result['success'] == 'false'
              logger.warn("Failed to update Salesforce profile '#{result['fullName']}' for ##{@connection_authorization.id}: #{result.to_json}")
            end
          end
        else
          logger.warn("Failed to update Salesforce profiles for ##{@connection_authorization.id}: #{response.body.to_json}")
        end
      end
    end

    def update_params_for(record)
      record.merge(connection_authorization_id: @connection_authorization.id)
    end

    def api
      @connection_authorization.salesforce_api
    end
  end
end
