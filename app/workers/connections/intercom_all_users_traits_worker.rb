module Connections
  # Public: Find all users for each scoring profile that has
  #         been connected with Intercom and queue a job to sync
  #         their Intercom ID as a custom trait.
  class IntercomAllUsersTraitsWorker
    include Sidekiq::Worker

    sidekiq_options queue: :intercom

    # Public: Run the job
    #
    # params - The Hash of options for the worker:
    #          :access_token - The String access token for connecting to the
    #                          Intercom API.
    #          :product_id   - The Integer ID for the product that we want to
    #                          sync data with.
    #
    # Return nil
    def perform(params)
      self.product = Product.find(params['product_id'])
      users.each do |user|
        Connections::IntercomUserTraitsWorker.perform_async(
          access_token: params['access_token'],
          api_key: product.api_key,
          email: user['email'],
          tracking_id: user['tracking_id']
        )
      end
    end

    private

    attr_accessor :product

    # Private: Fetch the scoring profiles associated with the current product
    #          that have an active Intercom connection.
    #
    # Returns an Array of Integers
    def score_ids
      product
        .scores
        .includes(:connections)
        .where(connections: { active: true, integration: :intercom })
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
