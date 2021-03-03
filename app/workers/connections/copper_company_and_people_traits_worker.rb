module Connections
  # Public: A worker responsible for fetching company and person traits from the
  #         Copper API and then sending them as traits back into Sherlock. Depending
  #         on the "Create New Record" setting, this worker may create new records
  #         within Copper.
  #
  class CopperCompanyAndPeopleTraitsWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :background

    # 30 is some arbitrary limit put in place to stay within Copper's 180 req/min
    # rate limit. At the time of writing this, there is no rate limiting mechanism
    # that can be shared across workers, so the thinking is to give each Copper worker
    # a piece of the allowed request rate.
    # This worker in particular sends several requests per job so the limit is set even lower
    # to account for a one-to-many relationship between jobs and Copper API requests.
    # Rate limited requests are retried by the Copper client.
    sidekiq_throttle({ threshold: { limit: 30, period: 1.minute } })

    # Public: Fetch a group and its users from Copper by first querying
    #         the Search endpoints to retrieve the Copper record IDs. If
    #         matches are found, create new record if and only if the
    #         `createNewRecord` metadata setting is enabled.
    #
    #         Once we've either found or created a matching company and persons,
    #         send their Copper attributes back into Sherlock as traits. This includes
    #         their internal Copper ID and profile URL.
    #
    # params - The Hash of options that define the target of this worker:
    #          :api_key           - The String API key for the `Product`
    #                               connected to Copper.
    #          :credentials       - The Hash containing the access and refresh
    #                               token strings for connecting to the Copper
    #                               API.
    #          :metadata          - The Hash containing account ID and setting
    #                                of the connectedCopper accounts.
    #          :group             - The group to fetch or create.
    #          :users             - The list of users to fetch or create. All users
    #                               in this list are expected to be part of the same group.
    #
    # Returns nil
    def perform(params)
      self.account_id = params['metadata']['account_id']
      self.client = Providers::Copper::Client.new(
        api_token: params['credentials']['api_token'],
        email: params['credentials']['email']
      )

      tracker = Providers::Sherlock.new(params['api_key'])
      createNewRecords = params['metadata']['createNewRecords']

      group = params['group']
      users = params['users']

      if group.present?
        fetch_or_create_company(group, createNewRecords)
        if company
          tracker.update_group(group['tracking_id'], company_traits)
        end
      end

      users.each do |user|
        person = fetch_or_create_person(user, createNewRecords)

        if person.present?
          tracker.update_user(user['tracking_id'], person_traits(person))
          next
        end

        lead = fetch_or_create_lead(user, createNewRecords)
        tracker.update_user(user['tracking_id'], lead_traits(lead)) if lead.present?
      end
    end

    private

    attr_accessor :client, :account_id, :company

    # fetch_or_create_person fetches the person or creates one if the
    # Create New Records setting is enabled and a record cannot be found.
    def fetch_or_create_person(user, create)
      begin
        person = client.fetch_person_by_email(user['email'])

        if !person.present? && create
          fields = {
            name: user['name'].presence || user['email'].split("@").first,
            emails: [
              {
                email: user['email'],
                category: 'work'
              }
            ],
          }

          fields[:company_id] = company['id'] if company.present?
          person = client.create_person(fields.compact)
        end

        person
      rescue => e
        log("failed to fetch or create person record from copper user_id=#{user['id']} status_code=#{e.response[:status]}")
        return nil
      end
    end

    def fetch_or_create_lead(user, create)
      begin
        lead = client.fetch_lead_by_email(user['email'])

        # TODO: Not implemented yet
        if !lead.present? && create && false
          fields = {
            name: user['name'].presence || user['email'].split("@").first,
            emails: [
              {
                email: user['email'],
                category: 'work'
              }
            ],
          }

          fields[:company_id] = company['id'] if company.present?
          lead = client.create_lead(fields.compact)
        end

        lead
      rescue => e
        log("failed to fetch or create lead record from copper user_id=#{user['id']} status_code=#{e.response[:status]}")
        return nil
      end
    end

    # fetch_or_create_company fetches the company or creates one if the
    # Create New Records setting is enabled and a record cannot be found.
    def fetch_or_create_company(group, create)
      return unless group.present? && group['name'].present?

      company = if group['internal_company_id'].present?
                  client.fetch_company_by_id(group['internal_company_id'])
                else
                  client.fetch_company_by_name(group['name'])
                end

      begin
        self.company = company

        if !company && create
          self.company = client.create_company({
            name: group['name']
          })
        end
      rescue => e
        log("failed to fetch or create company record from copper group_id=#{group['id']} status_code=#{e.response[:status]}")
        return nil
      end
    end

    def company_id
      company.dig('id')
    end

    def company_profile_url
      return {} if company_id.nil? || account_id.nil?
      {
        copper_profile_url: "https://app.prosperworks.com/companies/#{account_id}/app?p=db#/organization/#{company_id}"
      }
    end

    def company_traits
      { copper_id: company_id }.merge(company_profile_url)
    end

    def person_profile_url(person_id)
      return {} if person_id.nil? || account_id.nil?
      {
        copper_profile_url: "https://app.prosperworks.com/companies/#{account_id}/app?p=db#/contact/#{person_id}"
      }
    end

    def person_traits(person)
      id = person.dig('id')

      {
        copper_id: id,
        copper_entity_type: 'contact',
      }.merge(
        person_profile_url(id)
      )
    end

    def lead_profile_url(lead_id)
      return {} if lead_id.nil? || account_id.nil?
      {
        copper_profile_url: "https://app.prosperworks.com/companies/#{account_id}/app?p=db#/lead/#{lead_id}"
      }
    end

    def lead_traits(lead)
      id = lead.dig('id')

      {
        copper_id: id,
        copper_entity_type: 'lead',
      }.merge(
        lead_profile_url(id)
      )
    end

    def log(message)
      logger.info("#{self.class}: #{message}")
    end
  end
end
