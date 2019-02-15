module App
  class ActivityController < KmAuthenticatedController
    load_resource :score, parent: true

    DEFAULT_LIMIT = 20

    def show
      authorize! :read, @score

      @id = params.require(:id)

      # FIXME: these queries haven't been ported yet
      ReportingDB::Connection.for_product(product) do |db|
        over_time = db.over_time_for_event(event_id: @id, profile_id: @score.id)

        @occurrences_over_time = over_time.map do |row|
          { weeks_ago: row['weeks_ago'], count: row['event_count'] }
        end
        @people_over_time = over_time.map do |row|
          { weeks_ago: row['weeks_ago'], count: row['person_count'] }
        end
      end

      product.query do |query|
        @event = query.events(
          profile_id: @score.id,
          event_id: @id,
          lookback: lookback,
          include: {
            id: true,
            name: true,
            count: true,
            user_count: true,
            avg_times_per_user: true,
            score: true,
            avg_user_score: true
          }
        ).map do |row|
          # FIXME
          row['total_events'] = row.delete('count')
          row['total_users'] = row.delete('user_count')
          row['total_score'] = row.delete('score')
          row['avg_score'] = row.delete('avg_user_score')
          row
        end.first

        @top_users = query.users(
          **top_params,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            name: true,
            email: true,
            display_name: true,
            event_count: true
          }
        ).map do |row|
          # FIXME
          row['count'] = row.delete('event_count')
          row
        end

        @top_accounts = query.groups(
          **top_params,
          include: {
            id: true,
            name: true,
            event_count: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true
          }
        ).map do |row|
          # FIXME
          row['count'] = row.delete('event_count')
          row
        end
      end
    end

    private

    def top_params
      {
        profile_only: true,
        profile_id: @score.id,
        event_id: @id,
        event_lookback: lookback,
        order_by: 'event_count',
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
  end
end
