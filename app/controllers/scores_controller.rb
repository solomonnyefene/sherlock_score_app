class ScoresController < KmAuthenticatedController
  load_and_authorize_resource

  def index

  end

  def show

  end

  def create
    if @score.save
      # whoot!
    else
      render_error status: 404, messages: @score.errors.full_messages
    end
  end

  def update
    if @score.update(update_params)
      # whoot!
    else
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
