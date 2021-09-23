module Connections
  # Public: Find all users and groups for each scoring profile that have
  #         not been connected with Copper and queue a job to sync
  #         their values as a custom traits.
  class CopperTraitsWorker
    include Sidekiq::Worker

    sidekiq_options queue: :copper

    # Public: Trigger jobs to fetch properties from the Person and from the
    #         Company records on Copper.
    #
    # params - The Hash of options for the worker:
    #          :credentials - The Hash of strings for the access and refresh
    #                         tokens for connecting to the Copper API.
    #          :product_id  - The Integer ID for the product that we want to
    #                         sync data with.
    #
    # Return nil
    def perform(params)
      # 2021-09-23
      # Temporarily disabling the Sherlock to Copper sync due to
      # critical performance issues with the Copper API
      return

      self.product = Product.find(params['product_id'])
      return unless product

      self.client = Providers::Copper::Client.new(
        api_token: params['credentials']['api_token'],
        email: params['credentials']['email']
      )
      copper_account = fetch_copper_account
      return unless copper_account

      params['metadata'] ||= {}
      params['metadata'].tap do |metadata|
        metadata['account_id'] = copper_account['id']
      end

      groups.each do |group|
        Connections::CopperCompanyAndPeopleTraitsWorker.perform_async(
          api_key: product.api_key,
          credentials: params['credentials'],
          metadata: params['metadata'],
          product_id: product.id,
          users: users_by_group_id[group[:id]] || [],
          group: {
            name: group[:name],
            tracking_id: group[:tracking_id],
            internal_company_id: group[:group_trait_internal_company_id],
          }
        )
      end

      # Enqueue one job per user.
      #
      users_by_group_id['unknown']&.each do |user|
        Connections::CopperCompanyAndPeopleTraitsWorker.perform_async(
          api_key: product.api_key,
          credentials: params['credentials'],
          metadata: params['metadata'],
          product_id: product.id,
          users: [user]
        )
      end

      users_by_group_id['unknown']
    end

    private

    attr_accessor :product, :client

    def users_by_group_id
      @users_by_group_id ||=
        users.each_with_object({}) do |user, memo|
          next unless user[:email]
          group_id = user[:group_id] || 'unknown'
          if !memo[group_id]
            memo[group_id] = [user]
          else
            memo[group_id].push(user)
          end
        end
    end

    # Private: Fetch a list of all users that do not have a `copper_id` trait.
    #
    # Returns an Array of Hashes { email, tracking_id }
    def users
      @users ||=
        product.query do |query|
          query.users(
            trait_names: ['copper_entity_type'],
            custom_filter: {
              comparison_mode: 'any_value',
              negate: true,
              property: 'copper_id',
              type: 'trait'
            },
            include: {
              id: true,
              tracking_id: true,
              email: true,
              name: true,
              group_id: true
            }
          ).all.map(&:symbolize_keys)
        end
    end

    # Private: Fetch a list of all groups that do not have a `copper_id` trait.
    #
    # Returns an Array of Hashes { name, tracking_id }
    def groups
      @groups ||=
        product.query do |query|
          query.groups(
            trait_names: ['internal_company_id'],
            custom_filter: {
              comparison_mode: 'any_value',
              negate: true,
              property: 'copper_id',
              type: 'trait'
            },
            include: {
              id: true,
              tracking_id: true,
              name: true
            }
          ).all.map(&:symbolize_keys)
        end
    end

    def fetch_copper_account
      client.fetch_account
    rescue Faraday::ServerError, Faraday::ClientError => e
      status_code =  e&.response&.dig(:status)
      logger.error("CopperTraitsWorker error fetching Copper account product_id=#{product.id} status=#{status_code}")
      nil
    rescue => e
      logger.error("CopperTraitsWorker error exception: #{e}")
    end
  end
end
