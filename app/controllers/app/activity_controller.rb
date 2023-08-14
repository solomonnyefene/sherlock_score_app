module App
  class ActivityController < KmAuthenticatedController
    load_resource :score, parent: true

    DEFAULT_LIMIT = 20

    def show
      authorize! :read, @score

      @id = params.require(:id)

      product.query do |query|
        @event = cache(["activity", @score, @id, lookback]) do
          query.events(
            profile_id: @score.id,
            event_id: @id,
            lookback: lookback,
            include: {
              id: true,
              name: true,
              score: true,
              weight: true,
              count: true,
              user_count: true,
              group_count: true,
              avg_times_per_user: true,
              avg_times_per_group: true,
              avg_user_score: true,
              avg_group_score: true
            }
          ).first&.symbolize_keys
        end

        over_time = cache(["activty_over_time", @score, @id, lookback]) do
          query.events_over_time(
            profile_id: @score.id,
            event_id: @id,
            lookback: lookback,
            include: {
              days_ago: true,
              count: true,
              user_count: true,
              group_count: true,
            }
          ).map(&:symbolize_keys)
        end

        @events_over_time = fill_over_time_zeroes(over_time, :count)
        @users_over_time = fill_over_time_zeroes(over_time, :user_count)
        @groups_over_time = fill_over_time_zeroes(over_time, :group_count)

        @top_users_by_event = top_users("event_count")
        @top_groups_by_event = top_groups("event_count")

        @top_users_by_score = top_users("score")
        @top_groups_by_score = top_groups("score")
      end
    end

    def adoption
      authorize! :read, @score

      @id = params.require(:id)

      product.query do |query|
        @adoption_rate_over_time = cache(["activity/adoption", @score, @id, lookback]) do
          query.misc.event_adoption_rate_over_time(
            @score.id,
            @id,
            lookback,
            @score.lookback
          )
        end
      end
    end

    private

      def top_users(order_by)
        product.query do |query|
          query.users(
            **top_params(order_by),
            include: {
              id: true,
              display_name_with_group: true,
              score: true,
              email: true,
              score_change: true,
              event_count: true
            }
          ).all
        end
      end

      def top_groups(order_by)
        product.query do |query|
          query.groups(
            **top_params(order_by),
            include: {
              display_name: true,
              email: true,
              event_count: true,
              id: true,
              name: true,
              score: true,
              score_change: true
            }
          ).all
        end
      end

      def top_params(order_by)
        {
          profile_only: true,
          profile_id: @score.id,
          event_id: @id,
          event_lookback: lookback,
          order_by: order_by,
          desc: true,
          limit: DEFAULT_LIMIT
        }
      end

      def product
        @product ||= @score.product
      end

      def lookback
        @lookback ||= (params[:lookback] || @score.lookback).to_i
      end

      def fill_over_time_zeroes(rows, field)
        counts = rows.map { |row| [row[:days_ago], row[field]] }.to_h

        Array.new(lookback + 1) do |days_ago|
          {
            days_ago: days_ago,
            count: counts[days_ago] || 0
          }
        end
      end
  end
end
