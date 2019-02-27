module Connections
  class SalesforceFanoutWorker
    include Sidekiq::Worker

    def perform(result)
      @result = result

      users.each do |user|
        Connections::SalesforceUserUpdateWorker.perform_async(update_params_for(user))
      end

      groups.each do |group|
        Connections::SalesforceAccountUpdateWorker.perform_async(update_params_for(group))
      end
    end

    private

    def update_params_for(record)
      record.merge(connection_authorization_id: connection_authorization_id)
    end

    def users
      @users ||= @result['users']
    end

    def groups
      @groups ||= @result['groups']
    end

    def connection_authorization_id
      @connection_authorization_id ||= @result['connection_authorization_id']
    end
  end
end
