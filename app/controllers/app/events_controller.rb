module App
  class EventsController < KmAuthenticatedController
    DEFAULT_BY = "total_score".freeze
    DEFAULT_ORDER = "DESC".freeze
    DEFAULT_OFFSET = 0
    DEFAULT_LOOKBACK = 7

    load_resource :score, parent: true

    def index
      authorize! :read, @score
      @score.product.query do |query|
        # FIXME: implement pagination
        @total = 0

        # FIXME
        by = sort_params[:by]
        if by == "total_users"
          by = "user_count"
        elsif by == "total_events"
          by = "count"
        elsif by == "total_groups"
          by = "group_count"
        elsif by == "total_score"
          by = "score"
        elsif by == "avg_score"
          by = "avg_user_score"
        end

        @events = Rails.cache.fetch(
          "#{cache_key}#{params.key?(:user_id) ? '/users' : '/accounts'}/events"
        ) do
          query.events(
            active_users: !!params[:active_users],
            desc: sort_params[:order].casecmp("desc").zero?,
            group_id: params[:account_id],
            group_segment: params[:account_segment],
            limit: sort_params[:limit],
            lookback: params[:lookback] || DEFAULT_LOOKBACK,
            lookback_yesterday: lookback_yesterday?,
            non_profile_only: params[:scope] == "nonscored",
            offset: sort_params[:offset],
            order_by: by,
            profile_id: @score.id,
            profile_only: params[:scope] == "scored",
            respect_group_blacklist: params[:user_id].nil? && params[:group_id].nil?,
            respect_user_blacklist: params[:user_id].nil?,
            user_id: params[:user_id],
            user_segment: params[:user_segment],
            include: {
              avg_group_score: true,
              avg_times_per_group: true,
              avg_times_per_user: true,
              avg_user_score: true,
              count: true,
              display_name: true,
              group_adoption_rate: need_adoption?,
              group_adoption_rate_growth: need_adoption?,
              group_count: true,
              id: true,
              name: true,
              percentage_of_total_score: true,
              score: true,
              user_adoption_rate: need_adoption?,
              user_adoption_rate_growth: need_adoption?,
              user_count: true,
              weight: true
            }
          ).all
        end

        if need_adoption?
          @average_adoption_rate = @events.size == 0.0 ? 0 : @events.map { |event| event["user_adoption_rate"] }.inject(&:+).to_f / @events.size
          @average_adoption_rate_growth = @events.size == 0.0 ? 0 : @events.map { |event| event["user_adoption_rate_growth"] }.inject(&:+).to_f / @events.size
          @average_group_adoption_rate = @events.size == 0.0 ? 0 : @events.map { |event| event["group_adoption_rate"] }.inject(&:+).to_f / @events.size
          @average_group_adoption_rate_growth = @events.size == 0.0 ? 0 : @events.map { |event| event["group_adoption_rate_growth"] }.inject(&:+).to_f / @events.size
          @average_user_score = @events.size == 0.0 ? 0 : @events.map { |event| event["avg_user_score"] }.inject(&:+).to_f / @events.size
          @average_group_score = @events.size == 0.0 ? 0 : @events.map { |event| event["avg_group_score"] }.inject(&:+).to_f / @events.size
        end
      end
    end

    def show
      authorize! :read, @score

      @score.product.query do |query|
        @event = Rails.cache.fetch(
          "#{cache_key}#{params.key?(:user_id) ? '/users' : '/accounts'}/event/#{params[:id]}"
        ) do
          query.events(
            event_id: params[:id],
            group_id: params[:account_id],
            profile_id: @score.id,
            respect_group_blacklist: params[:user_id].nil? && params[:account_id].nil?,
            respect_user_blacklist: params[:user_id].nil?,
            user_id: params[:user_id],
            include: {
              count: true,
              id: true,
              name: true,
              score: true,
              weight: true
            }
          ).first&.symbolize_keys || {}
        end

        over_time = Rails.cache.fetch(
          [
            cache_key,
            params.key?(:user_id) ? "/users" : "/accounts",
            "/event/#{params[:id]}/over_time"
          ].join
        ) do
          query.events_over_time(
            event_id: params[:id],
            group_id: params[:account_id], profile_id: @score.id,
            respect_group_blacklist: params[:user_id].nil? && params[:account_id].nil?,
            respect_user_blacklist: params[:user_id].nil?,
            user_id: params[:user_id],
            include: {
              count: true,
              days_ago: true
            }
          ).all
        end

        counts_by_days_ago = {}
        max_days_ago = nil
        over_time.each do |row|
          days_ago = row["days_ago"]
          counts_by_days_ago[days_ago] = row["count"]
          max_days_ago = days_ago # results are sorted by days_ago ASC
        end

        @over_time = if max_days_ago.nil?
          []
                     else
                       Array.new(max_days_ago + 1) do |days_ago|
                         {
                           days_ago: days_ago,
                           count: counts_by_days_ago[days_ago] || 0
                         }
                       end.sort_by { |row| row[:days_ago] }
        end
      end
    end

    private

      def cache_key
        [
          @score.cache_key_with_version,
          params[:account_id],
          params[:account_segment],
          params[:active_users],
          params[:group_id],
          params[:lookback],
          params[:scope],
          params[:segment],
          params[:user_id],
          params[:user_segment],
          sort_params.hash
        ].hash
      end

      def lookback_yesterday?
        params[:lookback].to_i == 1
      end

      def need_adoption?
        !params[:user_id] && !params[:account_id]
      end

      def sort_params
        @sort_params ||= {
          by: params[:by] || DEFAULT_BY,
          limit: params[:limit],
          offset: params[:offset] || DEFAULT_OFFSET,
          order: params[:order] || DEFAULT_ORDER
        }
      end
  end
end
