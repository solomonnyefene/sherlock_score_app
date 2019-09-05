module Connections
  # Public: Find all users for each scoring profile that has
  #         been connected with Hubspot and queue a job to sync
  #         their values as a custom traits.
  class HubspotAllUsersTraitsWorker
    include Sidekiq::Worker

    sidekiq_options queue: :background

    # Public: Trigger jobs to fetch properties from the Contact and from the
    #         Company records on Hubspot.
    #
    # params - The Hash of options for the worker:
    #          :credentials - The Hash of strings for the access and refresh
    #                         tokens for connecting to the Hubspot API.
    #          :product_id  - The Integer ID for the product that we want to
    #                         sync data with.
    #
    # Return nil
    def perform(params)
      self.product = Product.find(params['product_id'])
      users.each do |user|
        Connections::HubspotUserTraitsWorker.perform_async(
          api_key: product.api_key,
          credentials: params['credentials'],
          email: user[:email],
          tracking_id: user[:tracking_id]
        )
      end
      emails_by_group.each_pair do |tracking_id, email|
        Connections::HubspotCompanyTraitsWorker.perform_async(
          api_key: product.api_key,
          credentials: params['credentials'],
          email: email,
          group_tracking_id: tracking_id
        )
      end
    end

    private

    attr_accessor :product

    # Private: Fetch the scoring profiles associated with the current product
    #          that have an active Hubspot connection.
    #
    # Returns an Array of Integers
    def score_ids
      product
        .scores
        .includes(:connections)
        .where(connections: { active: true, integration: :hubspot })
        .map(&:id)
    end

    # Private: Fetch a de-duplicated list of users for all the active scores.
    #
    # Returns an Array of Hashes { email, group_id, tracking_id }
    def users
      @users ||= product.query do |query|
        TrackedUserWithEmailQuery.new(query: query, score_ids: score_ids).all
      end
    end

    # Private: Map `group_tracking_id`s by their associated user `email`.
    #
    #          This allows us to get a single email address per group ID
    #          and avoid duplication caused by multiple users of a single
    #          account.
    #
    # Returns a Hash, eg. { 1 => 'user@sherlockscore' }
    def emails_by_group
      @emails_by_group ||= users.each_with_object({}) do |user, memo|
        user['email'] &&
          memo[user['group_tracking_id']] = user['email']
      end
    end
  end
end
