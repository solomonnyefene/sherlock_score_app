module App
  class SegmentsController < KmAuthenticatedController
    load_resource :score, parent: true
    load_resource

    def index
      authorize! :read, @score

      @segments = @score.segments
    end

    def create
      authorize! :create, @segment

      if @segment.save
        RefreshSegmentWorker.perform_async(@segment.id)
      else
        render_error status: 400, messages: @segment.errors.full_messages
      end
    end

    def update
      authorize! :update, @segment

      if @segment.update(update_params)
        RefreshSegmentWorker.perform_async(@segment.id)
      else
        render_error status: 400, messages: @segment.errors.full_messages
      end
    end

    def destroy
      authorize! :destroy, @segment

      if @segment.destroy
        # Kick off worker to remove segment from the reporting db
      else
        render_error status: 400, messages: @segment.errors.full_messages
      end
    end

    private

    def create_params
      update_params.merge(
        default: false,
        product_id: @score.product_id,
        score_id: @score.id,
        created_by_user_id: current_user.id,
      )
    end

    def update_params
      params.permit(:name, :scope).merge(
        filter_definition: params.require(:filter_definition).permit!,
        status: :enqueued,
        status_changed_at: Time.current,
      )
    end
  end
end
