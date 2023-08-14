module Connections
  # Public: A worker responsible for fetching company and person traits from the
  #         Copper API and then sending them as traits back into Sherlock. Depending
  #         on the "Create New Record" setting, this worker may create new records
  #         within Copper.
  #
  class CopperCompanyAndPeopleTraitsWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :copper,
                    retry: 2

    # Custom field definition IDs from Copper's internal
    # 2928 instance to be synced as traits in Sherlock.
    #
    COPPER_2928_COMPANY_CF_MAPPINGS = {
      24889  => "Copper Account Manager",
      90798  => "Copper CSM Email",
      123842 => "Copper High Value Onboarding",
      417933 => "Copper OB Manager",
      433555 => "Copper OB Status",
      2052   => "Copper CS Manager",
    }.freeze

    COPPER_2928_LEAD_CF_MAPPINGS = {
      9482 => "Copper AE Assignee"
    }.freeze

    INTERNAL_FIELDS_MAPPING = {
      "company" => COPPER_2928_COMPANY_CF_MAPPINGS,
      "lead"    => COPPER_2928_LEAD_CF_MAPPINGS
    }.freeze

    COPPER_INTERNAL_INSTANCE = 2928
    COPPER_2928_PRODUCT_ID = 974

    # At the time of writing this, there is no rate limiting mechanism that can
    # be shared across workers, so the thinking is to give each Copper worker
    # a piece of the allowed request rate.
    #
    # Allow maximum jobs being processed within 1 minute window.
    #
    # The public limit for Copper's API rate limit is 180 req/min
    # however the internal limit for 2928 is 500 req/min.
    #
    # On 2-April-2021, we made three changes:
    #
    # (1) Updated CopperTraitsWorker to enqueue one CopperCompanyAndPeopleTraitsWorker
    #     per user in the `users_by_group_id['unknown']` category (previously, it would
    #     pass all users in that group to this job -- currently that's 2,330 records).
    #
    # (2) Because of the above, we are increasing the throttle threshold limit to 100 (from 30).
    #     This is still substantially under the max rate limit to account for the fact that
    #     CopperCompanyAndPeopleTraitsWorker must share Copper Dev API resources with CopperWorker.
    #
    # (3) In addition, we are adding a @key_suffix which will assign the throttling limit at the
    #     Sherlock Product level (e.g. throttling is not aggregated across all Sherlock customers).
    #
    sidekiq_throttle({
      threshold: {
        limit: ->(params) do
          Providers::Copper::JobThreshold.new(params["product_id"]).current_limit
        end,
        period:     1.minute,
        key_suffix: ->(params) { params["product_id"] }
      }
    })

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
      self.account_id = params.dig("metadata", "account_id")
      if account_id.blank?
        log("CopperCompanyAndPeopleTraitsWorker no account params=#{params.to_json}")
        return
      end

      self.client = Providers::Copper::Client.new(
        api_token: params["credentials"]["api_token"],
        email: params["credentials"]["email"]
      )
      self.product_id = params["product_id"]

      tracker = Providers::Sherlock.new(params["api_key"])
      createNewRecords = params["metadata"]["createNewRecords"]

      group = params["group"]
      users = params["users"]
      puts "<<<>>>>>"
      if group.present?
        puts "<<<>>>>> groups present"
        fetch_or_create_company(group, createNewRecords)
        if company
          log("CopperCompanyAndPeopleTraitsWorker update group company=#{company.slice('id', 'name')&.to_json}")
          tracker.update_group(group["tracking_id"], company_traits)
        end
      end

      lead, person = nil, nil
      users.each do |user|
        if (person = fetch_or_create_person(user, createNewRecords))
          log("CopperCompanyAndPeopleTraitsWorker update person=#{person.slice('id', 'name')&.to_json}")
          tracker.update_user(
            user["tracking_id"],
            user_traits(person, "contact")
          )
        elsif (lead = fetch_or_create_lead(user, createNewRecords))
          log("CopperCompanyAndPeopleTraitsWorker update lead=#{lead.slice('id', 'name')&.to_json}")
          tracker.update_user(
            user["tracking_id"],
            user_traits(lead, "lead")
          )
        end
      end

      increase_throttle_limit if company || lead || person
      # Temp log this job to get visibility on frequency and time of day.
      log("CopperCompanyAndPeopleTraitsWorker product_id=#{product_id} user_id=#{users.first&.dig('id')} group_id=#{group&.dig('id')}")
    end

    private

      attr_accessor :client, :account_id, :company, :product_id

      # fetch_or_create_person fetches the person or creates one if the
      # Create New Records setting is enabled and a record cannot be found.
      def fetch_or_create_person(user, create)
        begin
          person = client.fetch_person_by_email(user["email"])

          if !person.present? && create
            fields = {
              name: user["name"].presence || user["email"].split("@").first,
              emails: [
                {
                  email: user["email"],
                  category: "work"
                }
              ],
            }

            fields[:company_id] = company["id"] if company.present?
            person = client.create_person(fields.compact)
          end

          person
        rescue => e
          status_code = e&.response&.dig(:status)
          log("failed to fetch or create person record in copper: ClientError user_id=#{user['id']} status_code=#{status_code}")
          decrease_throttle_limit if rate_limited?(status_code)
          nil
        end
      end

      def fetch_or_create_lead(user, create)
        begin
          lead = client.fetch_lead_by_email(user["email"])

          # TODO: Not implemented yet
          if !lead.present? && create && false
            fields = {
              name: user["name"].presence || user["email"].split("@").first,
              emails: [
                {
                  email: user["email"],
                  category: "work"
                }
              ],
            }

            fields[:company_id] = company["id"] if company.present?
            lead = client.create_lead(fields.compact)
          end

          lead
        rescue => e
          status_code = e&.response&.dig(:status)
          log("failed to fetch or create lead in copper: ClientError user_id=#{user['id']} status_code=#{status_code}")
          decrease_throttle_limit if rate_limited?(status_code)
          nil
        end
      end

      # fetch_or_create_company fetches the company or creates one if the
      # Create New Records setting is enabled and a record cannot be found.
      def fetch_or_create_company(group, create)
        begin
          return unless group&.dig("name")

          company = nil
          company = client.fetch_company_by_id(group["internal_company_id"]) if group["internal_company_id"]
          company = client.fetch_company_by_name(group["name"]) unless company
          puts "company >>>>> #{company.inspect}"

          self.company = company

          if !company && create
            self.company = client.create_company({
              name: group["name"]
            })
          end
        rescue => e
          status_code = e&.response&.dig(:status)
          log("failed to fetch or create company record in copper: ClientError group_id=#{group['id']} status_code=#{status_code}")
          decrease_throttle_limit if rate_limited?(status_code)
          nil
        end
      end

      def decrease_throttle_limit
        Providers::Copper::JobThreshold.new(product_id).decrease_limit
      end

      def increase_throttle_limit
        Providers::Copper::JobThreshold.new(product_id).increase_limit
      end

      def rate_limited?(status_code)
        status_code.to_i == 429
      end

      def company_id
        company.dig("id")
      end

      def company_traits
        traits = {}

        if copper_internal?
          custom_field_traits = internal_custom_traits(company, "company")
          traits.merge!(custom_field_traits)
        end

        traits.tap do |trait|
          trait[:copper_id]          = company_id
          trait[:copper_profile_url] = copper_profile_url(account_id, company_id, "organization")
          trait[:copper_assignee_id] = company.dig("assignee_id")
        end
      end

      def user_traits(entity, entity_type)
        id          = entity.dig("id")
        copper_url  = copper_profile_url(account_id, id, entity_type)
        traits      = {}

        if copper_internal? && entity_type == "lead"
          custom_field_traits = internal_custom_traits(entity, "lead")
          traits.merge!(custom_field_traits)
        end

        traits.tap do |trait|
          trait[:copper_id]          = id
          trait[:copper_entity_type] = entity_type
          trait[:copper_profile_url] = copper_url
          trait[:copper_assignee_id] = entity.dig("assignee_id")
        end
      end

      def copper_profile_url(account_id, entity_id, entity_type)
        return "" unless account_id && entity_id && entity_type
        uri = URI::HTTPS.build(
          host:     "app.prosperworks.com",
          path:     "/companies/#{account_id}/app",
          query:    "p=db",
          fragment: "/#{entity_type}/#{entity_id}"
        )
        uri.to_s
      end

      def log(message)
        logger.info("#{self.class}: #{message}")
      end

      def copper_internal?
        account_id == COPPER_INTERNAL_INSTANCE
      end

      # For Copper's internal 2928 instance only, identify the `custom_field`s
      # that should be synced as traits into Sherlock, and return their values.
      #
      def internal_custom_traits(entity, entity_type)
        mapping = INTERNAL_FIELDS_MAPPING[entity_type]

        fields_to_sync = []

        entity.with_indifferent_access[:custom_fields].each do |custom_field|
          cfd_id = custom_field[:custom_field_definition_id]
          next unless mapping[cfd_id]
          fields_to_sync << [mapping[cfd_id], custom_field[:value].to_s]
        end

        fields_to_sync.to_h
      end
  end
end
