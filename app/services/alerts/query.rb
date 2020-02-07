# frozen_string_literal: true

module Alerts
  ### Public: This handles the logic for fetching accounts or users to be
  #           displayed in alerts.
  class Query
    def initialize(alert:, connection: nil, ids:)
      @activation_alert = alert.activation_alert?
      @connection = connection
      @display_traits = alert.display_traits || alert.default_display_traits
      @ids = ids
      @new_user_alert = alert.new_user_alert?
      @product = alert.product
      @scope = alert.scope == 'account' ? 'group' : alert.scope
      @score = alert.score
    end

    def run
      return [] if ids.empty?

      product.query_connection do |connection|
        @connection ||= connection
        hubspot_id = %(#{scope}_trait_#{hubspot_trait_id(scope)}).to_sym
        hubspot_owner = %(#{scope}_trait_#{hubspot_owner_id(scope)}).to_sym
        if scope == 'user'
          enriched_users
        else
          enriched_groups
        end
          .map(&:symbolize_keys)
          .map do |record|
            record[:hubspot_id] = record[hubspot_id]
            record[:hubspot_owner_id] = record[hubspot_owner]
            record
          end
      end
    end

    private

    attr_reader :activation_alert, :display_traits, :ids, :new_user_alert,
                :product, :scope, :score

    def enriched_users
      query.users(
        common_attributes.merge(
          user_id: ids,
          traits: customer_traits(:user),
          include: common_include.merge(
            email: true,
            # the include is not a typo; it's so we can build a link
            group_id: display_traits_mask.include?(:group_name) || new_user_alert,
            group_name: display_traits_mask.include?(:group_name) || new_user_alert
          )
        )
      )
    end

    def enriched_groups
      query.groups(
        common_attributes.merge(
          group_id: ids,
          traits: customer_traits(:group),
          include: common_include.merge(
            active_user_percentage: display_traits_mask.include?(:active_user_percentage),
            active_users: display_traits_mask.include?(:active_users),
            total_users: display_traits_mask.include?(:total_users)
          )
        )
      )
    end

    def common_attributes
      {
        adoption_lookback: @score.lookback,
        profile_id: @score.id,
        profile_only: true
      }
    end

    def common_include
      {
        activation_rate: display_traits_mask.include?(:activation_rate) || activation_alert,
        adoption_rate_overall: display_traits_mask.include?(:adoption_rate_overall),
        adoption_rate_recent: display_traits_mask.include?(:adoption_rate_recent),
        first_seen: display_traits_mask.include?(:first_seen),
        id: true,
        last_seen: display_traits_mask.include?(:last_seen),
        name: true,
        score: true,
        score_change: true,
        segments: display_traits_mask.include?(:segments),
        tracking_id: true
      }
    end

    def customer_traits(scope)
      prefix = "#{scope}_trait_"
      traits = display_traits
               .select { |t| t.start_with?(prefix) }
               .map { |t| t[prefix.length..-1].to_i }
               .sort
      hubspot_id = hubspot_trait_id(scope)
      traits.push(hubspot_id) if hubspot_id
      hubspot_owner_id = hubspot_owner_id(scope)
      traits.push(hubspot_owner_id) if hubspot_owner_id
      traits
    end

    def hubspot_trait_id(scope)
      result = query.traits(name: 'hubspot_id', scope: scope).first
      result['id'] if result
    end

    def hubspot_owner_id(scope)
      result = query.traits(name: 'hubspot_owner_id', scope: scope).first
      result['id'] if result
    end

    def query
      ::Query::Factory.new(
        @connection,
        activation_factory: ActivationFactory.new(score),
        name_trait: product.display_trait,
        name_trait_scope: product.display_trait_scope,
        timezone: product.timezone
      )
    end

    def display_traits_mask
      @display_traits_mask ||= display_traits.map { |trait| [trait.to_sym, true] }.to_h
    end
  end
end
