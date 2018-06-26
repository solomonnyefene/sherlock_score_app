module Queries
  class GroupsController < Queries::QueryController
    before_action :validate_plan

    def index
      @result= db.groups(
        display_trait: product.account_display_name_mapping || 'name' || 'account name' || 'tracking_id',
        trait_scope: product.account_id_mapping === 'group id' ? 'group' : 'user',
        **query_params.merge(all_params)
      )
      @total = db.count_groups
    end

    def show
      @score_trend = db.score_trend_for_group(group_id, **query_params)
      @traits = db.traits_for_group(group_id)
      @event_breakdown = db.user_event_breakdown_for_group(group_id, **query_params.merge(all_params))
      @active_users = db.count_active_users_for_group(group_id, **query_params)
      @total_users = db.count_total_users_for_group(group_id)
      @excluded = !db.group_blacklisted?(group_id).nil?
    end

    private

    def validate_plan
      if !product.account.subscription.in_good_standing? || product.account.subscription.watson?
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
