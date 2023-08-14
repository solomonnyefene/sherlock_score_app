module Intercom
  class StartsController < ApplicationController
    skip_before_action :verify_authenticity_token

    def create
      @current_user = User.find_by_email(params[:admin][:email])
      return unless @current_user && params[:customer][:user_id] && product

      product.query do |query|
        ids = query.users(
          matches: params[:customer][:user_id],
          include: { profile_list: true }
        ).first
        break unless ids
        profile_ids = ids["profile_ids"]&.split(",")&.map(&:to_i) & active_score_ids
        break unless profile_ids
        @scores = product.scores.where(id: profile_ids)
        break unless @scores.any?

        @user = query.users(
          adoption_lookback: score.lookback,
          lookback: score.lookback,
          matches: params[:customer][:user_id],
          profile_id: score.id,
          profile_only: true,
          respect_blacklist: false,
          include: {
            activation_rate: true,
            adoption_rate_recent: true,
            display_name: true,
            first_seen: true,
            frequency: true,
            group_id: true,
            id: true,
            score: true,
            score_change: true,
            segments: true,
            tracking_id: true
          }
        ).first&.symbolize_keys

        if extended?
          @group = query.groups(
            adoption_lookback: score.lookback,
            group_id: @user[:group_id],
            lookback: score.lookback,
            profile_id: score.id,
            respect_blacklist: false,
            include: {
              activation_rate: true,
              active_users: true,
              adoption_rate_recent: true,
              first_seen: true,
              frequency: true,
              name: true,
              score: true,
              score_change: true,
              segments: true,
              total_users: true
            }
          ).first&.symbolize_keys
        end
      end
    end

    private

      def active_score_ids
        product.scores.includes(:connections).where(connections: { active: true }).map(&:id)
      end

      def current_score_id
        @current_score_id ||= score.id
      end
      helper_method :current_score_id

      def extended?
        params[:component_id] == "view-more"
      end
      helper_method :extended?

      def group_segments
        @group_segments ||= score.segments.where(id: @group[:segments]&.split(",")).pluck(:name)
      end
      helper_method :group_segments

      def group_tenure
        @group_tenure ||= Time.at(@group[:first_seen] / 1000)
      end
      helper_method :group_tenure

      def product
        @product ||= @current_user.products.first
      end

      def score_options
        @score_options ||= @scores&.map do |score|
          {
            id: score.id,
            text: score.name
          }
        end || []
      end
      helper_method :score_options

      def score
        @score ||= if params[:input_values]
          @product.scores.find_by(id: params[:input_values][:profile_id])
                   else
                     @scores.first
        end
      end
      helper_method :score

      def segments
        @segments ||= score.segments.where(id: @user[:segments]&.split(",")).pluck(:name)
      end
      helper_method :segments

      def tenure
        @tenure ||= @user[:first_seen] && Time.at(@user[:first_seen] / 1000)
      end
      helper_method :tenure
  end
end
