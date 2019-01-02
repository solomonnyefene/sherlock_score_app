module App
  class ActivityController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      ReportingDB::Connection.for_product(product) do |db|
        @id = params.require(:id)
        @event = db.find_event(@id, {
          profile_id: @score.id,
          score_lookback: @score.lookback,
          event_lookback: lookback
        })
        over_time = db.over_time_for_event(event_id: @id, profile_id: @score.id)

        @occurrences_over_time = over_time.map do |row|
          { weeks_ago: row['weeks_ago'], count: row['event_count'] }
        end
        @people_over_time = over_time.map do |row|
          { weeks_ago: row['weeks_ago'], count: row['person_count'] }
        end

        @top_users = db.top_active_users_by_event(
          @id,
          profile_id: @score.id,
          lookback: lookback
        )
        @top_accounts = db.top_groups_by_event(
          event_id: @id,
          profile_id: @score.id,
          display_trait: product.display_trait,
          trait_scope: product.display_trait_scope,
          lookback: lookback
        )
      end
    end

    private

    def product
      @product ||= @score.product
    end

    def lookback
      @lookback ||= (params[:lookback] || @score.lookback)
    end

  end
end
