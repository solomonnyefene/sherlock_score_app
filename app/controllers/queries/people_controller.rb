module Queries
  class PeopleController < Queries::QueryController
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_SORT_BY = 'score'.freeze
    DEFAULT_SORT_DIRECTION = 'DESC'.freeze

    def run
      people = ReportingDB::Users.all(
        events: events,
        quantile_score: quantile_score,
        lookback: lookback,
        product: product
      )

      active_user_count = ReportingDB::ActiveUsers.count(
        lookback: lookback,
        product: product
      )

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          eventIds: events,
          people: people,
          totalActiveUsers: active_user_count
        }
      }
    end

    private

    def sort_by
      params.permit({
        sort_by: ['score', 'identity', *events]
      })

      params['sort_by'] || DEFAULT_SORT_BY
    end

    def sort_direction
      params.permit({
        sort_direction: %w[asc ASC desc DESC]
      })

      params['sort_direction'] || DEFAULT_SORT_DIRECTION
    end

    def limit
      params[:limit] || DEFAULT_LIMIT
    end

    def offset
      params[:offset] || DEFAULT_OFFSET
    end
  end
end
