module Queries
  class GroupsController < Queries::QueryController
    before_action :validate_plan

    def index
      @result= db.groups(query_params.merge(all_params))
      @total = db.count_groups
    end

    def show
      @score_trend = db.score_trend_for_group(group_id, **query_params)
      @traits = db.traits_for_group(group_id)
      @event_breakdown = db.user_event_breakdown_for_group(group_id, **query_params.merge(all_params))
      @active_users = db.count_active_users_for_group(group_id, **query_params)
      @total_users = db.count_total_users_for_group(group_id)
    end

    private

    def validate_plan
      if !current_user.accounts.first.subscription.in_good_standing? || current_user.accounts.first.subscription.watson?
        render status: :unauthorized
      end
    end

    def all_params
      params.permit(:limit, :offset, :order, :by).merge(query_params).to_h.symbolize_keys
    end

    def query_params
      { lookback: lookback }
    end

    def group_id
      @group_id ||= params.require(:id)
    end
  end
end
