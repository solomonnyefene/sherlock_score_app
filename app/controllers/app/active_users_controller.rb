module App
  class ActiveUsersController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      with_reporting_db do |db|
        user_id = params.require(:id)
        @active_user = db.active_user(@score.id, user_id, lookback: @score.lookback)
        @blacklisted = db.user_blacklisted?(user_id, @score.id)
        @score_over_time = db.score_over_time_for_user(@score.id, user_id, lookback: @score.lookback)
        @segments = @score.segments.where(id: db.segments_by_user(user_id, @score.id))
        @traits = db.traits_for_user(user_id)
        @breakdown = db.event_breakdown_for_user(@score.id, user_id, **query_params)
      end
    end

    private

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end

    def query_params
      params.permit(:limit, :offset, :order, :by).merge(
        lookback: @score.lookback
      ).to_h.symbolize_keys
    end
  end
end
