require 'email_regex'

module Connections
  # Public: A worker to handle fetching values from the Hubspot
  #         user record and then passing them as traits on the
  #         user back into the reporting DB.
  #
  #         This worker has a throttle applied to it to prevent triggering
  #         the Hubspot API rate limit.
  #
  #         There is a burst limit of 100 calls per 10 seconds. The daily
  #         limit is 500k calls.
  class HubspotUserTraitsWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :background

    sidekiq_throttle threshold: { limit: 100, period: 10.seconds }

    # Public: Fetch the user from Hubspot by their email address
    #         and track their Hubspot ID and profile URL as a custom
    #         traits.
    #
    # params - The Hash options that define the target of this worker:
    #          :api_key     - The String API key for the `Product` connected
    #                         to Intercom.
    #          :credentials - The Hash containing the access and refresh token
    #                         strings for connecting to the Hubspot API.
    #          :email       - The String email address of the user that
    #                         we want to fetch from Intercom.
    #          :tracking_id - The String identifier that is used to associate
    #                         traits with a user in the reporting DB.
    #
    # Returns nil
    def perform(params)
      return unless params['email']
      self.api =
        Providers::Hubspot::Connection.new(
          **params['credentials'].symbolize_keys
        )
      return unless params['email'] =~ EmailRegex::EMAIL_ADDRESS_REGEX
      self.user = api.find_by_email(URI.escape(params['email']))
      return unless user
      tracker = Providers::Sherlock.new(params['api_key'])
      tracker.update_user(params['tracking_id'], traits)
    end

    private

    attr_accessor :api, :user

    def lifecycle
      return {} unless user['properties']&.key?('lifecyclestage')
      @lifecycle ||=
        {
          hubspot_lifecycle_stage: user['properties']['lifecyclestage']['value']
        }
    end

    def owner_id?
      user['properties']&.key?('hubspot_owner_id') &&
        user['properties']['hubspot_owner_id']['value'].present?
    end

    def owner
      return {} unless owner_id?
      @owner ||=
        api.find_owner_by_id(user['properties']['hubspot_owner_id']['value'])
    end

    def traits
      @traits = {
        hubspot_id: user['vid'], hubspot_profile_url: user['profile-url']
      }
      unless owner.empty?
        @traits.merge!(
          hubspot_owner_email: owner['email'],
          hubspot_owner_id: user['properties']['hubspot_owner_id']['value'],
          hubspot_owner_name: [owner['firstName'], owner['lastName']].join(' ')
        )
      end
      @traits.merge!(lifecycle) unless lifecycle.empty?
      @traits
    end
  end
end
