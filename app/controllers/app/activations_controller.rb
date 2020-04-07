module App
  class ActivationsController < KmAuthenticatedController
    load_resource :score, parent: true
    load_resource :activation

    after_action :refresh_activation_segments, except: :index

    def index
      authorize! :read, @score

      @activations = @score.activations
    end

    def create
      authorize! :create, @activation

      if @activation.invalid?
        render_error(status: 400, messages: @activation.errors.full_messages)
      else
        @activation.save
      end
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

    def refresh_activation_segments
      @score.segments.with_activation_rate.each do |segment|
        RefreshSegmentWorker.perform_async(segment.id)
      end
    end

    def create_params
      update_params.merge(score_id: @score.id)
    end

    def update_params
      params.permit(
        :scope,
        activation_steps_attributes: [
          :id, :_destroy, filter: FilterTree::Filter::FILTERS.keys.push(:type)
        ],
        steps: FilterTree::Filter::FILTERS.keys.push(:type)
      )
    end
  end
end
