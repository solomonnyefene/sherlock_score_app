class ScoresController < KmAuthenticatedController
  load_and_authorize_resource

  def index

  end

  def show

  end

  def create
    unless @score.save
      render_error status: 404, messages: @score.errors.full_messages
    end
  end

  def update
    unless @score.update(update_params)
      render_error status: 404, messages: @score.errors.full_messages
    end
  end

  private

  def create_params
    {
      product_id: params.require(:product_id),
      config: params.require(:config).permit!
    }
  end

  def update_params
    { config: params.require(:config).permit! }
  end
end
