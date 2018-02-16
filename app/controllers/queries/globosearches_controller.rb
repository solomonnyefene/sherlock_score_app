module Queries
  class GlobosearchesController < Queries::QueryController
    def show
      @results = db.search_globally_for(params[:id], lookback: lookback)
    end
  end
end
