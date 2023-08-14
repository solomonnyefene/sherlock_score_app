module Query
  # Public: Generate a list of accounts for a given scoring profile
  #         and lookback period.
  class AccountList
    # Public: Create an instance of the query.
    #
    # params      - A Hash of the params to filter the account list by.
    # score       - The scoring profile we want to retrieve the accounts for.
    # sort_params - A Hash containing the sort options.
    #
    # Returns AccountList
    def initialize(params:, score:, sort_params:)
      self.params = params
      self.score = score
      self.sort_params = sort_params
    end

    def all
      cache("account_list") do
        score.product.query do |query|

          @data_types = query.traits(
              scope: "group",
              include: { id: true, name: true , data_type: true }
            ).map { |row| row }

          @data_types = %w[user group].flat_map do |scope|
            query.traits(
              scope: scope,
              include: { id: true, name: true , data_type: true }
            ).map do |row|
              row["scope"] = scope
              row
            end
          end

          query.groups(
            common_attributes.merge(
              adoption_lookback: lookback,
              include: columns,
              lookback: lookback,
              trait_ids: traits,
              data_types: @data_types,
              **sort_params
            )
          ).all
        end
      end
    end

    def column_names
      @column_names ||= columns.select { |_, include| include }.keys
    end

    def summary
      cache("accounts_summary") do
        score.product.query do |query|
          query
            .group_summary(common_attributes.merge(include: { total_groups: true }))
            .pluck_first("total_groups")
        end
      end
    end

    def stats_summary
      cache("stats/accounts_summary") do
        score.product.query do |query|
          query.group_summary(
            active: active,
            adoption_lookback: lookback,
            include: {
              active_groups: true,
              active_groups_last_period: true,
              avg_activation_rate: true,
              avg_active_users: true,
              avg_active_users_last_period: true,
              avg_active_users_percentage: true,
              avg_active_users_percentage_last_period: true,
              avg_adoption_rate: true,
              avg_overall_adoption_rate: true,
              avg_score: true,
              avg_score_last_period: true,
              total_groups: true
            },
            profile_id: profile_id,
            profile_only: true,
            segment_id: segment_id
          ).first&.symbolize_keys
        end
      end
    end

    private

      attr_accessor :params, :score, :sort_params

      delegate :lookback, to: :score

      def active
        @active ||= params[:segment] === "-1" || params[:active] === "true"
      end

      def cache(key_suffix)
        Rails.cache.fetch(
          "#{score.cache_key_with_version}/#{cache_params_hash}/#{key_suffix}"
        ) do
          yield
        end
      end

      def cache_params_hash
        [
          mask.hash,
          active,
          segment_id,
          segmentation_limit,
          segmentation_trait_id,
          segmentation_trait_value_id,
          traits.hash,
          sort_params.hash
        ].hash
      end

      def columns
        @columns ||= {
          id: true,
          activation_rate: mask.include?(:activation_rate),
          active_user_percentage: mask.include?(:active_user_percentage),
          active_users: mask.include?(:active_users),
          adoption_rate_overall: mask.include?(:adoption_rate_overall),
          adoption_rate_recent: mask.include?(:adoption_rate_recent),
          display_name: true,
          first_seen: mask.include?(:first_seen),
          frequency: mask.include?(:frequency),
          last_seen: mask.include?(:last_seen),
          name: true,
          score: true,
          raw_score: true,
          score_change: true,
          segments: mask.include?(:segments),
          total_users: mask.include?(:total_users),
          tracking_id: true,
          owner_name: true
        }
      end

      def common_attributes
        @common_attributes ||= {
          active: active,
          profile_id: profile_id,
          profile_only: true,
          segment_id: segment_id,
          segmentation_limit: segmentation_limit,
          segmentation_trait_id: segmentation_trait_id,
          segmentation_trait_value_id: segmentation_trait_value_id
        }
      end

      def mask
        @mask ||= Array.wrap(params[:column]).map { |col| [col.to_sym, true] }.to_h
      end

      def profile_id
        score.id
      end

      def segment_id
        @segment_id ||= params[:segment] === "-1" ? nil : params[:segment]
      end

      def segmentation_limit
        params[:segmentation_limit]
      end

      def segmentation_trait_id
        params[:segmentation_trait_id]
      end

      def segmentation_trait_value_id
        params[:segmentation_trait_value_id]
      end

      def traits
        @traits ||= params[:traits]
      end
  end
end
