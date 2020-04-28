module Connections
  # Public: A worker responsible for fetching company properties from the
  #         Hubspot API and then sending them as traits to the group in
  #         our reporting DB.
  #
  #         This worker is throttled to comply with the Hubspot API rate
  #         limit.
  #
  #         There is a burst limit of 100 calls per 10 seconds. The daily
  #         limit is 500k calls.
  class HubspotCompanyTraitsWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :background

    sidekiq_throttle({ threshold: { limit: 100, period: 10.seconds } })

    # Public: Fetch companies from Hubspot by first querying the Contact to
    #         retrieve the Hubspot Company ID, then send the relevant traits
    #         to our API.
    #
    # params - The Hash of options that define the target of this worker:
    #          :api_key           - The String API key for the `Product`
    #                               connected to Intercom.
    #          :credentials       - The Hash containing the access and refresh
    #                               token strings for connecting to the Hubspot
    #                               API.
    #          :email             - The String email address of the user we want
    #                               to use to fetch the company.
    #          :group_tracking_id - The String tracking ID of the group we want
    #                               to send traits to.
    #
    # Returns nil
    def perform(params)
      return unless params['email']
      self.api =
        Providers::Hubspot::Connection.new(
          **params['credentials'].symbolize_keys
        )
      self.user = api.find_by_email(params['email'])
      return unless user && company
      tracker = Providers::Sherlock.new(params['api_key'])
      tracker.update_group(params['group_tracking_id'], traits)
    end

    private

    attr_accessor :api, :user

    def company
      return {} if company_id.blank?
      @company ||= api.find_company(company_id)
    end

    def company_id
      user['properties']&.key?('associatedcompanyid') &&
        user['properties']['associatedcompanyid']['value']
    end

    def lifecycle
      return {} unless company['properties']&.key?('lifecyclestage')
      @lifecycle ||=
        {
          hubspot_lifecycle_stage:
            company['properties']['lifecyclestage']['value']
        }
    end

    def owner
      return {} if owner_id.blank?
      @owner ||= api.find_owner_by_id(owner_id)
    end

    def owner_id
      company['properties']&.key?('hubspot_owner_id') &&
        company['properties']['hubspot_owner_id']['value']
    end

    def owner_traits
      return {} if owner.empty?
      {
        hubspot_owner_email: owner['email'],
        hubspot_owner_name: [owner['firstName'], owner['lastName']].join(' ')
      }
    end

    def profile_url
      return {} unless company.key?('portalId') && company_id
      {
        hubspot_profile_url:
          "https://app.hubspot.com/contacts/#{company['portalId']}/company/#{
            company_id
          }"
      }
    end

    def traits
      { hubspot_id: company_id, hubspot_portal_id: company['portalId'] }.merge(
        owner_traits
      ).merge(profile_url).merge(lifecycle)
    end
  end
end
