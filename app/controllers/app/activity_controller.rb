module App
  class ActivityController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      product = @score.product
      lookback = params[:lookback] || @score.lookback

      with_reporting_db do |db|
        @id = params.require(:id)
        @event = db.find_event(
          @id,
          {profile_id: @score.id,
          score_lookback: @score.lookback,
          event_lookback: lookback}
        )
        @occurrences_over_time = db.occurrences_over_time_for_event(
          event_id: @id,
          profile_id: @score.id
        )
        @people_over_time = db.people_over_time_for_event(
          event_id: @id,
          profile_id: @score.id
        )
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

    def with_reporting_db(&_block)
      product = @score.product
      db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

      begin
        yield db
      ensure
        db.close
      end
    end

  end
end
