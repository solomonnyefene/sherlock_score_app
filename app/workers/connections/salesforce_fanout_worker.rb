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
      # FIXME: check responses
      api.create_fields
      api.update_profiles
    end

    def update_params_for(record)
      record.merge(connection_authorization_id: @connection_authorization.id)
    end

    def api
      @connection_authorization.salesforce_api
    end
  end
end
