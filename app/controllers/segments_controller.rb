class SegmentsController < KmAuthenticatedController
  load_and_authorize_resource :product, parent: true
  load_and_authorize_resource through: :product

  after_action :queue_segment_runner, except: :index

  def index
    @segments = @product.segments
  end

  def show; end

  def create
    unless @segment.save
      render_error status: 400, messages: @segment.errors.full_messages
    end
  end

  def update
    unless @segment.update(update_params)
      render_error status: 400, messages: @segment.errors.full_messages
    end
  end

  def destroy
    unless @segment.destroy
      render_error status: 400, messages: @segment.errors.full_messages
    end
  end

  private

    def queue_segment_runner
      @product.scores.map do |score|
        RefreshWorker.perform_async(
          [score.id]
        )
      end
    end

    def create_params
      update_params.merge(created_by_user_id: current_user.id)
    end

    def update_params
      params.permit(:name, :score_id).merge(filter_definition_params)
    end

    def filter_definition_params
      { filter_definition: params[:filter_definition]&.permit! }.compact
    end
end
