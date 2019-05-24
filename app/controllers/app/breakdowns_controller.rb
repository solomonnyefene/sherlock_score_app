module App
  class BreakdownsController < KmAuthenticatedController
    load_resource :score, parent: true

    def index
      authorize! :read, @score

      @score.product.query do |query|
        @events = query
                  .events_by_group(profile_id: @score.id)
                  .all
                  .group_by { |event| event['group_name'] }
      end
    end
  end
end
