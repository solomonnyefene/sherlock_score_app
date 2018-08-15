module App
  class SegmentsController < KmAuthenticatedController
    load_resource :score

    def index
      authorize! :read, @score

      @segments = @score.segments
    end
  end
end
