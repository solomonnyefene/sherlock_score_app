module App
  class GlobosearchesController < KmAuthenticatedController
    load_resource :score, parent: true

    DEFAULT_LIMIT = 5

    def show
      authorize! :read, @score

      @score.product.query do |query|
        @users = Rails.cache.fetch([cache_key, "/search/users"].join) do
          query.users(
            **search_params,
            respect_blacklist: false,
            include: {
              id: true,
              tracking_id: true,
              score: true,
              score_change: true,
              name: true,
              email: true
            }
          ).all
        end

        @accounts = Rails.cache.fetch([cache_key, "/search/accounts"].join) do
          query.groups(
            **search_params,
            respect_blacklist: false,
            include: {
              id: true,
              tracking_id: true,
              name: true,
              active_users: true,
              score: true
            }
          ).all
        end

        @events = Rails.cache.fetch([cache_key, "/search/events"].join) do
          query.events(
            **search_params,
            order_by: "user_count",
            lookback: @score.lookback,
            respect_blacklist: true,
            include: {
              id: true,
              name: true,
              count: true,
              user_count: true
            }
          ).all
        end
      end
    end

    private

      def cache_key
        [
          @score.cache_key_with_version,
          search_params.hash
        ].hash
      end

      def search_params
        {
          profile_only: false,
          profile_id: @score.id,
          matches: params.require(:id),
          order_by: "score",
          desc: true,
          limit: DEFAULT_LIMIT
        }
      end
  end
end
