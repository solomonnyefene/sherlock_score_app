module Connections
  # Public: Find all users for each scoring profile that has
  #         been connected with Hubspot and queue a job to sync
  #         their values as a custom traits.
  class HubspotAllUsersTraitsWorker
    include Sidekiq::Worker

    sidekiq_options queue: :background

    # Public: Run the job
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
        next unless user['email']
        Connections::HubspotUserTraitsWorker.perform_async(
          api_key: product.api_key,
          credentials: params['credentials'],
          email: user['email'],
          tracking_id: user['tracking_id']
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
    # Returns an Array of Hashes { email,  tracking_id }
    def users
      @users ||= product.query do |query|
        score_ids.map do |id|
          query
            .users(
              profile_id: id,
              profile_only: true,
              include: {
                email: true,
                tracking_id: true
              }
            )
            .all
        end.flatten.compact.uniq
      end
    end
  end
end
