module Hubspot
  class CompanyCardsController < ApplicationController
    skip_before_action :verify_authenticity_token

    def show
      return head 204 unless current_user && product
    end

    private

      def active_score_ids
        product.scores.includes(:connections).where(connections: { active: true }).map(&:id)
      end

      def current_user
        @current_user ||= User.find_by_email(params[:userEmail]) if params[:userEmail].present?
      end

      def percentage(value)
        (value.to_f * 100).round
      end
      helper_method :percentage

      def product
        current_user.products.first
      end

      def scores
        @scores ||= product.query do |query|
          # group_id = query.users(matches: params[:domain], include: { group_id: true }).all.last
          group_id = query.misc.find_group_id_by_trait(scope: "group", trait: "hubspot_id", value: params[:associatedObjectId])
          # return [] unless group_id
          # ids = query
          #       .groups(group_id: group_id['group_id'], include: { profile_list: true })
          #       .first
          # return [] unless ids
          # profile_ids = ids['profile_ids']&.split(',')&.map(&:to_i) & active_score_ids
          # return [] unless profile_ids

          return [] unless group_id
          ids = query
                .groups(group_id: group_id, include: { profile_list: true })
                .first
          return [] unless ids
          profile_ids = ids["profile_ids"]&.split(",")&.map(&:to_i) & active_score_ids
          return [] unless profile_ids

          product.scores.where(id: profile_ids).map do |score|
            result = query.groups(
              adoption_lookback: score.lookback,
              # group_id: group_id['group_id'],
              group_id: group_id,
              lookback: score.lookback,
              profile_id: score.id,
              profile_only: true,
              respect_blacklist: false,
              include: {
                activation_rate: true,
                active_users: true,
                adoption_rate_recent: true,
                adoption_rate_overall: true,
                first_seen: true,
                frequency: true,
                id: true,
                last_seen: true,
                score: true,
                score_change: true,
                segments: true,
                total_users: true
              }
            ).first&.symbolize_keys
            {
              score_id: score.id,
              score_name: score.name,
              segments: score
                .segments
                .where(id: result[:segments]&.split(","))
                .pluck(:name)
                .join(", "),
              tenure: result[:first_seen] && Time.at(result[:first_seen] / 1000)
            }.reverse_merge(result)
          end
        end
      end
      helper_method :scores
  end
end
