module Connections
  # Public: Find all users and accounts that do not have a hubspot_id
  #          trait and queue a job to sync their Hubspot values as a custom traits.
  class HubspotAllTraitsWorker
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
      self.params = params.with_indifferent_access
      self.product = Product.find(self.params[:product_id])
      Connections::HubspotContactTraitsWorker.perform_async(
        api_key: product.api_key,
        credentials: self.params[:credentials],
        users: users.map do |user|
          {
            email: user[:email],
            tracking_id: user[:tracking_id]
          }
        end
      )

      Connections::HubspotCompanyTraitsWorker.perform_async(
        api_key: product.api_key,
        credentials: self.params[:credentials],
        groups: groups.map do |group|
          {
            name: group[:name],
            tracking_id: group[:tracking_id]
          }
        end
      )
    end
    attr_accessor :product, :params
    private

      # Private: Fetch a list of all users that do not have a `hubspot_id` trait.
      #
      # Returns an Array of Hashes { email, tracking_id }
      def users
        @users ||=
          product.query do |query|
            query.users(
              custom_filter: {
                comparison_mode: "any_value",
                negate: true,
                property: "hubspot_id",
                type: "trait"
              },
              include: {
                tracking_id: true,
                email: true
              }
            ).all.map(&:symbolize_keys)
          end
      end

      # Private: Fetch a list of all groups that do not have a `hubspot_id` trait.
      #
      # Returns an Array of Hashes { name, tracking_id }
      def groups
        @groups ||=
          product.query do |query|
            query.groups(
              custom_filter: {
                comparison_mode: "any_value",
                negate: true,
                property: "hubspot_id",
                type: "trait"
              },
              include: {
                tracking_id: true,
                name: true
              }
            ).all.map(&:symbolize_keys)
          end
      end
  end
end
