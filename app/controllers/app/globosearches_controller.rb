module App
  class GlobosearchesController < KmAuthenticatedController
    load_resource :score, parent: true

    DEFAULT_LIMIT = 5

    def show
      authorize! :read, @score

      @score.product.query do |query|
        @users = query.users(
          **search_params,
          profile_users_only: false,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_change: true,
            name: true,
            email: true
          }
        ).all

        @accounts = query.groups(
          **search_params,
          profile_groups_only: false,
          include: {
            id: true,
            tracking_id: true,
            name: true,
            active_users: true,
            score: true
          }
        ).all
      end

      # FIXME: these queries haven't been ported yet
      ReportingDB::Connection.for_product(@score.product)  do |db|
        query = params.require(:id)

        @events = db.events_search(query, @score.id, @score.lookback)
      end
    end

    private

    def search_params
      {
        profile_id: @score.id,
        respect_blacklist: false,
        matches: params.require(:id),
        order_by: 'score',
        desc: true,
        limit: DEFAULT_LIMIT
      }
    end
  end
end
