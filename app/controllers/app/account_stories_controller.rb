module App
  class AccountStoriesController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def show
      score.product.query do |query|
        @account =
          Rails.cache.fetch(
            "#{@score.cache_key_with_version}/accounts/#{params[:id]}/stories"
          ) do
            query.groups(
              adoption_lookback: score.lookback,
              group_id: params[:id],
              lookback: score.lookback,
              profile_id: score.id,
              include: {
                activation_rate: true,
                active_users: true,
                active_users_last_period: true,
                adoption_rate_overall: true,
                adoption_rate_recent: true,
                event_usage_decreased: gate_slow_queries,
                event_usage_increased: gate_slow_queries,
                events_not_triggered: true,
                first_seen: true,
                incomplete_steps: true,
                last_active_user_name: true,
                last_seen: true,
                most_engaged_user_name: true,
                most_engaging_events_not_used: true,
                most_engaging_events_used: true,
                name: true,
                newly_active_user_list: true,
                newly_inactive_user_list: true,
                recently_disengaged_user_list: true,
                recently_engaged_user_list: true,
                recently_engaged_events: true,
                score: true,
                score_change_percentage_30d: true,
                score_change_percentage_7d: true,
                top_events_90_days: gate_slow_queries,
                top_events_all_time: true
              }
            ).first&.symbolize_keys
          end
      end
    end

    private

      attr_reader :score
      helper_method :score

      def gate_slow_queries
        Gatekeeper.enabled?(:slow_queries, current_user)
      end
  end
end
