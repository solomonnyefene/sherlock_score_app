require_relative '../../services/providers/hubspot/user_to_contact'

module Connections
  # Public: Sync tracked user details to a matching Hubspot Contact.
  #
  #         We want to keep Sherlock and Hubspot in sync. This worker
  #         is responsible for managing the process of fetching
  #         tracked user data and sending it to Hubspot via their
  #         API.
  class HubspotWorker
    include Sidekiq::Worker

    sidekiq_options queue: :background

    def perform(result)
      self.result = result
      create_client
      check_hubspot_setup
      update_users
    end

    private

    attr_accessor :client, :result

    def create_client
      credentials =
        ConnectionAuthorization
        .find(result['connection_authorization_id'])
        .credentials
      self.client = Providers::Hubspot::Connection.new(
        **credentials.symbolize_keys
      )
    end

    def check_hubspot_setup
      Providers::Hubspot::CheckSetup.run(
        client: client,
        score_name: result['score_name']
      )
    end

    def update_users
      users = result['users'].map do |user|
        Providers::Hubspot::UserToContact.new(
          score_name: result['score_name'],
          user: user
        ).call
      end
      users.each_slice(100) { |batch| client.update_contacts(batch) }
    end
  end
end
