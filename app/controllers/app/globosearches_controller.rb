module App
  class GlobosearchesController < KmAuthenticatedController
    load_resource :score, parent: true

    DEFAULT_LIMIT = 5

    def show
      authorize! :read, @score

      @score.product.query do |query|
        @users = query.users(
          **search_params,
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
          include: {
            id: true,
            tracking_id: true,
            name: true,
            active_users: true,
            score: true
          }
        ).all

        @events = query.events(
          **search_params,
          order_by: 'person_count',
          count_lookback: @score.lookback,
          include: {
            id: true,
            name: true,
            count: true,
            person_count: true
          }
        ).map do |row|
          # FIXME
          row['total_events'] = row.delete('count')
          row['users'] = row.delete('person_count')
          row
        end
      end
    end

    private

    def search_params
      {
        profile_only: false,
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
