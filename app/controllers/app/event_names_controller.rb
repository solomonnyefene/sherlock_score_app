module App
  class EventNamesController < KmAuthenticatedController
    load_resource :score, parent: true

    def index
      authorize! :read, @score
      @score.product.query do |query|
        @event_names = query.events(
          profile_id: @score.id,
          include: {
            id: true,
            name: true
          }
        ).all
      end
    end
  end
end
