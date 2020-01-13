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
    include Sidekiq::Benchmark::Worker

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

    def company_ids_by_email
      @company_ids_by_email ||=
        begin
          ids = {}
          users_by_group_id.each_slice(100) do |users|
            client
              .find_contacts_by_email(users.map(&:last))
              .each do |result|
                properties = result.last['properties']
                next if properties['associatedcompanyid'].nil?
                ids[properties['email']['value']] =
                  properties['associatedcompanyid']['value']
              end
          end
          ids
        end
    end

    def existing_emails
      @existing_emails ||= begin
                             hubspot_emails = {}
                             users.each_slice(100) do |users_slice|
                               emails = users_slice.map { |user| user['email'] }
                               client.find_contacts_by_email(emails).map do |contact|
                                 properties = contact.last['properties']
                                 next if properties['email'].nil?
                                 hubspot_emails[properties['email']['value']] = true
                               end
                             end
                             hubspot_emails.keys
                           end
    end

    def groups
      result['groups']
    end

    def groups_by_email
      @groups_by_email ||= users.each_with_object({}) do |user, memo|
        user['email'] &&
          memo[user['email']] = user['group_id']
      end
    end

    def groups_by_id
      @groups_by_id ||= groups.group_by { |group| group['id'] }
    end

    def log(message)
      logger.info("#{self.class}: #{message}")
    end

    def score_name
      result['score_name']
    end

    def update_companies
      companies = company_ids_by_email.map do |email, hubspot_id|
        group_id = groups_by_email[email]
        group = groups_by_id[group_id]&.first
        next if [hubspot_id, group_id, group].any?(&:nil?)
        Providers::Hubspot::GroupToCompany.new(
          group: group,
          hubspot_id: hubspot_id,
          score_name: score_name
        ).call
      end.compact
      log([
        'msg="Hubspot company matching"',
        "total_accounts=#{groups.size}",
        "hubspot_companies=#{company_ids_by_email.values.uniq.size}",
        "matches=#{companies.size}"
      ].join(' '))
      companies.each_slice(100) { |batch| client.update_companies(batch) }
    end

    def update_users
      contacts = users.map do |user|
        next unless user['email'] && existing_emails&.include?(user['email'])

        Providers::Hubspot::UserToContact.new(
          score_name: score_name,
          user: user
        ).call
      end.compact
      contacts.each_slice(100) { |batch| client.update_contacts(batch) }
      log([
        'msg="Hubspot user matching"',
        "total_users=#{users.size}",
        "matches=#{contacts.size}"
      ].join(' '))
    end

    def users
      result['users']
    end

    def users_by_group_id
      @users_by_group_id ||= users.each_with_object({}) do |user, memo|
        user['email'] &&
          user['group_id'].present? &&
          memo[user['group_id']] = user['email']
      end
    end
  end
end
