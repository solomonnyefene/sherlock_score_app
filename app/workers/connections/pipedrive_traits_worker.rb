module Connections
  # Public: Find all users for each scoring profile that has
  #         been connected with Pipedrive and queue a job to sync
  #         their values as a custom traits.
  class PipedriveTraitsWorker
    include Sidekiq::Worker

    sidekiq_options queue: :background

    # Public: Trigger jobs to fetch properties from the Person and from the
    #         Organization records on Pipedrive.
    #
    # params - The Hash of options for the worker:
    #          :credentials - The Hash of strings for the access and refresh
    #                         tokens for connecting to the Hubspot API.
    #          :product_id  - The Integer ID for the product that we want to
    #                         sync data with.
    #
    # Return nil
    def perform(params)
      self.product = Product.find(params["product_id"])
      users.each do |user|
        Connections::PipedrivePersonTraitsWorker.perform_async(
          api_key: product.api_key,
          credentials: params["credentials"],
          metadata: params["metadata"],
          email: user[:email],
          tracking_id: user[:tracking_id]
        )
      end
      groups.each_pair do |tracking_id, name|
        Connections::PipedriveOrganizationTraitsWorker.perform_async(
          api_key: product.api_key,
          credentials: params["credentials"],
          metadata: params["metadata"],
          name: name,
          group_tracking_id: tracking_id
        )
      end
    end

    private

      attr_accessor :product

      # Private: Fetch the scoring profiles associated with the current product
      #          that have an active Pipedrive connection.
      #
      # Returns an Array of Integers
      def score_ids
        product.scores.includes(:connections).where(
          connections: { active: true, integration: :pipedrive }
        ).map(&:id)
      end

      # Private: Fetch a de-duplicated list of users for all the active scores.
      #
      # Returns an Array of Hashes { email, group_id, tracking_id }
      def users
        @users ||=
          product.query do |query|
            TrackedUserWithEmailQuery.new(query: query, score_ids: score_ids).all
          end
      end

      # Returns a Hash, eg. { 1 => 'costco' }
      def groups
        @emails_by_group ||=
          users.each_with_object({}) do |user, memo|
            user[:group_name] && memo[user[:group_tracking_id]] = user[:group_name]
          end
      end
  end
end
