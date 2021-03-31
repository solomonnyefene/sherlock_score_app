module Connections
  # Public: A worker to handle fetching values from the Intercom
  #         user record and then passing them as traits on the
  #         user back into the reporting DB.
  class IntercomUserTraitsWorker
    include Sidekiq::Worker

    sidekiq_options queue: :intercom,
                    retry: 2

    # Public: Fetch the user from Intercom by their email address
    #         and track their Intercom ID as a custom trait.
    #
    # params - The Hash options that define the target of this worker:
    #          :access_token - The String access token for connecting
    #                          to the Intercom API.
    #          :api_key      - The String API key for the `Product` connected
    #                          to Intercom.
    #          :email        - The String email address of the user that
    #                          we want to fetch from Intercom.
    #          :tracking_id  - The String identifier that is used to associate
    #                          traits with a user in the reporting DB.
    #
    # Returns nil
    def perform(params)
      api = Providers::Intercom.new(params['access_token'])
      return unless params['email']
      begin
        user = api.find_user_by_email(params['email'])
        return unless user
        tracker = Providers::Sherlock.new(params['api_key'])
        tracker.update_user(
          params['tracking_id'],
          { intercom_app_id: user.app_id, intercom_id: user.id }
        )
      rescue Providers::Intercom::TryLater => e
        self.class.perform_at(e.message.to_i, params)
      end
    end
  end
end
