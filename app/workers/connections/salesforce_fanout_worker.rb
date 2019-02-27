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
      # we need to create the necessary Salesforce fields..
      response = api.create_fields
      unless response.success?
        raise "Failed to sync Salesforce fields for ##{@connection_authorization.id}: #{response.body.to_json}"
      end

      # and then make them available to all Salesforce profiles
      api.update_profiles do |response|
        unless response.success?
          raise "Failed to update Salesforce profiles for ##{@connection_authorization.id}: #{response.body.to_json}"
        end

        results = response.body['Envelope']['Body']['updateMetadataResponse']['result']
        results.each do |result|
          unless result['success']
            logger.warn("Failed to update Salesforce profile '#{result['fullName']}' for ##{@connection_authorization.id}")
          end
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
