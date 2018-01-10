class ScoresController < KmAuthenticatedController
  load_and_authorize_resource :product
  load_resource :score, through: :product

  def index
    @scores = @product.scores
  end

  def show; end

  def create
    authorize! :create, @score.product

    !@score.save &&
      render_error(status: 404, messages: @score.errors.full_messages)
  end

  def update
    !@score.update(update_params) &&
      render_error(status: 404, messages: @score.errors.full_messages)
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
