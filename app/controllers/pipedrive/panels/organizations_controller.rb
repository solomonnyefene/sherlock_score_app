module Pipedrive
  module Panels
    class OrganizationsController < ApplicationController
      skip_before_action :verify_authenticity_token

      http_basic_authenticate_with name: ENV["PIPEDRIVE_APP_PANEL_USERNAME"], password: ENV["PIPEDRIVE_APP_PANEL_PASSWORD"]

      def show
        return head 404 unless authorization && product
      end
      private

        def active_score_ids
          product.scores.includes(:connections).where(connections: { active: true }).map(&:id)
        end

        def authorization
          if params[:companyId].present?
            @authorization ||= ConnectionAuthorization.for_pipedrive_company_id(params[:companyId].to_i).first
          end
        end

        def product
          authorization.product
        end

        def org_name
          begin
            @org ||= client.fetch_organization(params[:selectedIds])
          rescue => e
            raise e
          end
          if !@org.present?
            # The response should be empty when the app panel doesn’t have an entity tied to it on the app’s side.
            render json: { data: [] }
            return head 200
          end

          @org["name"]
        end

        def client
          @client ||= Providers::Pipedrive::Client.new(
            access_token: authorization.credentials["access_token"],
            expires_at: authorization.credentials["expires_at"],
            refresh_token: authorization.credentials["refresh_token"],
            company_domain: authorization.metadata["company_domain"],
          )
        end

        def default_score
          @default_score ||= authorization.user.default_score
        end
        helper_method :default_score

        def percentage(value)
          (value.to_f * 100).round
        end
        helper_method :percentage

        def scores
          @scores ||= product.query do |query|
            group = query
                  .groups(matches: org_name, include: { profile_list: true })
                  .first
            if !group
              render json: { data: [] }
              return head 200
            end

            profile_ids = group["profile_ids"]&.split(",")&.map(&:to_i) & active_score_ids
            return [] unless profile_ids
            product.scores.where(id: profile_ids).map do |score|
              result = query.groups(
                adoption_lookback: score.lookback,
                group_id: group["id"],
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
                score_lookback: score.lookback,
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
end
