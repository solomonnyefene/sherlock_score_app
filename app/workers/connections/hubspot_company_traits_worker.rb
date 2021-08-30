module Connections
  # Public: A worker responsible for fetching company properties from the
  #         Hubspot API and then sending them as traits to the group in
  #         our reporting DB.
  class HubspotCompanyTraitsWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :background

    sidekiq_throttle({
      threshold: {
        limit: ->(params) do
          Providers::Hubspot::JobThreshold.new(params["product_id"]).current_limit
        end,
        period: 10.seconds,
        key_suffix: ->(params) { params["product_id"] },
      },
    })

    # Public: Fetch companies from Hubspot by fetching all companies from Hubspot,
    #         matching them to Sherlock accounts by name, then send the relevant traits
    #         to our tracking API.
    #
    # params - The Hash of options that define the target of this worker:
    #          :api_key           - The String API key for the `Product`
    #                               connected to Hubspot.
    #          :credentials       - The Hash containing the access and refresh
    #                               token strings for connecting to the Hubspot
    #                               API.
    #          :name              - The String name trait that should be used to
    #                               match the group to a Hubspot company.
    #          :tracking_id       - The String tracking ID of the group we want
    #                               to send traits to.
    #
    # Returns nil
    def perform(params)
      self.params = params.with_indifferent_access
      self.groups = params["groups"]
      self.tracker = Providers::Sherlock.new(params["api_key"])
      self.api =
        Providers::Hubspot::Connection.new(
          **params["credentials"].symbolize_keys,
        )

      return if groups.blank?
      Rails.logger.info("THIS IS GROUP DATA  #{groups.inspect}")

      groups.each do |group|
        if params["product_id"] == 1065
          company = companies_by_org_id[group["tracking_id"]]
          Rails.logger.info("RETURN COMPANY FOR ROSEROCKET #{company.inspect}")
        else
          company = companies_by_name[group["name"]]
          Rails.logger.info("RETURN COMPANY FOR OTHERS #{company.inspect}")
        end

        Rails.logger.info("COMPANY DATA #{company.inspect}")
        
        traits = if group["name"].blank?
            { hubspot_match_message: "missing name" }
          elsif company.blank?
            { hubspot_match_message: "company not matched by name or tracking_id" }
          else
            company_traits(company)
          end

        traits[:hubspot_match_timestamp] = Time.now.to_i
        

        tracker.update_group(group["tracking_id"], traits)
      end
    end

    private

    attr_accessor :api, :companies, :groups, :owners, :params, :tracker

    def companies
      @companies ||= api.find_all_companies
      increase_throttle_limit
      return @companies
    rescue ::Faraday::ClientError
      decrease_throttle_limit
    end

    def companies_by_name
      @company_ids_by_name ||=
        companies.each_with_object({}) do |company, hash|
          Rails.logger.send(:info, "THIS IS CURRENT COMPANY IN BY_NAME #{company.inspect}")
          name = company&.dig("properties", "name", "value")
          next unless name.present?
          hash[name] = company
        end

        Rails.logger.send(:info, "THESE ARE COMPANIES BY_NAME #{@company_ids_by_name.inspect}")

        return @company_ids_by_name
    end

    def companies_by_org_id
      @company_ids_by_org_id ||=
        companies.each_with_object({}) do |company, hash|
          Rails.logger.send(:info, "THIS IS CURRENT COMPANY IN BY_ORG_ID #{company.inspect}")
          rose_rocket_org_id = company&.dig("properties", "rose_rocket_org_id", "value")
          Rails.logger.send(:info, "THIS IS CURRENT COMPANY IN BY_ORG_ID #{company.inspect}")
          next unless rose_rocket_org_id.present?
          hash[rose_rocket_org_id] = company
        end
        return @company_ids_by_org_id
    end

    def company_traits(company)
      {
        hubspot_id: company["companyId"],
        hubspot_portal_id: company["portalId"],
        hubspot_match_message: "Match Found" 
      }
        .merge(owner_traits(company))
        .merge(profile_url(company))
        .merge(lifecycle(company))
    end

    def lifecycle(company)
      lcs = company.dig("properties", "properties", "lifecyclestage", "value")
      return {} unless lcs.present?

      {
        hubspot_lifecycle_stage: lcs,
      }
    end

    def owner_traits(company)
      id = company.dig("properties", "hubspot_owner_id", "value")
      owner = owners_by_id[id]
      return {} if owner.blank?

      {
        hubspot_owner_email: owner["email"],
        hubspot_owner_name: [owner["firstName"], owner["lastName"]].join(" "),
      }
    end

    def profile_url(company)
      return {} unless company.key?("portalId") && company.key?("companyId")

      {
        hubspot_profile_url: "https://app.hubspot.com/contacts/#{company["portalId"]}/company/#{company["companyId"]}",
      }
    end

    def owners
      @owners ||= api.find_all_owners
      increase_throttle_limit
      return @owners
    rescue ::Faraday::ClientError
      decrease_throttle_limit
    end

    def owners_by_id
      @owners_by_id ||=
        owners.each_with_object({}) do |owner, hash|
          hash[owner["ownerId"]] = owner
        end
    end

    def decrease_throttle_limit
      Providers::Hubspot::JobThreshold.new(params["product_id"]).decrease_limit
    end

    def increase_throttle_limit
      Providers::Hubspot::JobThreshold.new(params["product_id"]).increase_limit
    end
  end
end
