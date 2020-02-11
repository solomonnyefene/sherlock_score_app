module App
  class EventNamesController < KmAuthenticatedController
    load_resource :score, parent: true

    def index
      authorize! :read, @score
      @score.product.query do |query|
        @event_names = query.events(
          include: {
            id: true,
            name: true
          },
          limit: 250,
          profile_id: @score.id,
          profile_only: true
        ).all
      end
    end
  end
end
