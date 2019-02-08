module App
  class ActiveUsersController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score

      product = @score.product

      user_id = params.require(:id)

      product.query do |query|
        @user = query.users(
          profile_id: @score.id,
          user_id: user_id,
          respect_blacklist: false,
          adoption_lookback: @score.lookback,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_change: true,
            email: true,
            first_seen: true,
            last_seen: true,
            overall_scored_events: true,
            recently_scored_events: true,
            scoring_profile_events: true,
            group_id: true,
            blacklisted: true,
            segments: true
          }
        ).first&.symbolize_keys

        if @user
          @user_group_name = query.groups(
            group_id: @user[:group_id],
            respect_blacklist: false,
            include: { name: true }
          ).pluck_first('name')
        end
      end

      if @user
        @segments = @score.segments.where(id: @user[:segments].to_s.split(','))

        # FIXME: these queries haven't been ported yet
        ReportingDB::Connection.for_product(product) do |db|
          @score_over_time = db.score_over_time_for_user(@score.id, user_id)
          @traits = db.traits_for_user(user_id)
        end
      else
        render_error(status: 404, messages: ['Active user not found.'])
      end
    end
  end
end
