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
      credentials =
        ConnectionAuthorization
        .find(result['connection_authorization_id'])
        .credentials
      client = Providers::Hubspot::Connection.new(
        **credentials.symbolize_keys
      )
      Providers::Hubspot::CheckSetup.run(
        client: client,
        score_name: result['score_name']
      )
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
