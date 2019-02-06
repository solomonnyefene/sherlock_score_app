module App
  class ActivationsController < KmAuthenticatedController
    load_resource :score, parent: true
    load_resource :activation

    def index
      authorize! :read, @score

      @activations = @score.activations
    end

    def create
      authorize! :create, @activation

      @activation.save
    end

    def update
      authorize! :update, @activation

      @activation.update(update_params)
    end

    def destroy
      authorize! :destroy, @activation

      @activation.destroy
    end

    private

    def create_params
      update_params.merge(score_id: @score.id)
    end

    def update_params
      params.permit(:scope).merge(
        # bypass key whitelisting, as the filter trees are nested recursively
        steps_json: Array.wrap(params.require(:steps_json)).map(&:permit!)
      )
    end
  end
end
