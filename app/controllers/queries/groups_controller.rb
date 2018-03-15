module Queries
  class GroupsController < Queries::QueryController
    def index
      @result= db.groups(query_params.merge(all_params))
      @total = db.count_groups
    end

    private

    def all_params
      params.permit(:limit, :offset, :order, :by).merge(query_params).to_h.symbolize_keys
    end

    def query_params
      { lookback: lookback }
    end
  end
end
