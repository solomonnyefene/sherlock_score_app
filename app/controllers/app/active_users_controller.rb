module App
  class ActiveUsersController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      product = @score.product

      with_reporting_db do |db|
        user_id = params.require(:id)
        active_user = db.active_user(@score.id, user_id, lookback: @score.lookback)

        if (active_user.nil? || active_user['id'].nil?)
          render_error status: 404 and return
        end

        @active_user = active_user
        @blacklisted = db.user_blacklisted?(user_id, @score.id)
        @score_over_time = db.score_over_time_for_user(@score.id, user_id, lookback: @score.lookback)
        @segments = @score.segments.where(id: db.segments_by_user(user_id, @score.id))
        @traits = db.traits_for_user(user_id)
        @first_seen = db.user_first_seen(user_id)
        @last_seen = db.user_last_seen(user_id, @score.id)
        @user_group_id = db.user_group(user_id)
        @user_group_name = db.group_name(
          group_id: @user_group_id,
          display_trait: product.display_trait,
          trait_scope: product.display_trait_scope
        )
      end

      unless @active_user['score']
        render_error(status: 404, messages: ['Active user not found.'])
      end
    end

    private

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end
  end
end
