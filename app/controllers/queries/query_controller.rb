module Queries
  class QueryController < KmAuthenticatedController
    load_and_authorize_resource :score
    respond_to :json

    attr_reader :score

    def product
      @product ||= @score.product
    end

    def lookback
      @lookback ||= @score.lookback
    end

    def events
      @events ||= @score.events
    end

    def event_weights
      @event_weights ||= @score.event_weights
    end
  end
end
