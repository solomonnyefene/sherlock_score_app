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
      update_companies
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

    def company_ids
      @company_ids ||= client.find_all_companies.each_with_object({}) do |company, memo|
        company['properties']['name'] &&
          memo[company['properties']['name']['value']] = company['companyId']
      end
    end

    def groups
      result['groups']
    end

    def log(message)
      logger.error("#{self.class}: #{message}")
    end

    def score_name
      result['score_name']
    end

    def update_companies
      companies = groups.map do |group|
        hubspot_id = company_ids[group['name']]
        unless hubspot_id
          log(['msg="Unmatched Hubspot company"', "group=#{group}"])
          next
        end
        Providers::Hubspot::GroupToCompany.new(
          group: group,
          hubspot_id: company_ids[group['name']],
          score_name: score_name
        ).call
      end.compact
      companies.each_slice(100) { |batch| client.update_companies(batch) }
    end

    def users
      result['users']
    end

    def update_users
      contacts = users.map do |user|
        Providers::Hubspot::UserToContact.new(
          score_name: score_name,
          user: user
        ).call
      end
      contacts.each_slice(100) { |batch| client.update_contacts(batch) }
    end
  end
end
