module App
  class EventListsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def show; end

    private

    attr_accessor :score

    def events
      @events ||= cache [score.product, score, params[:q]] do
        score.product.query do |query|
          query.events(
            include: {
              count: true,
              id: true,
              name: true,
              weighted: true
            },
            limit: 100,
            matches: params[:q],
            order_by: 'count',
            desc: true,
            profile_id: score.id
          ).all
        end
      end
    end
    helper_method :events
  end
end
