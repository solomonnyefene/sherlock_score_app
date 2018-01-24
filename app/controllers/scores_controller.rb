class ScoresController < KmAuthenticatedController
  skip_before_action :verify_authenticity_token

  load_and_authorize_resource :product
  load_resource :score, through: :product

  def index
    @scores = @product.scores
  end

  def show; end

  def create
    authorize! :create, @score.product

    if @score.update(create_params)
      ReportingDB::Scores.refresh!(event_weights: @score.event_weights, product: @product)
    else
      render_error(status: 400, messages: @score.errors.full_messages)
    end
  end

  def update
    authorize! :create, @score.product

    if @score.update(update_params)
      ReportingDB::Scores.refresh!(event_weights: @score.event_weights, product: @product)
    else
      render_error(status: 400, messages: @score.errors.full_messages)
    end
  end

  private

  def create_params
    params.permit(:product_id).merge(
      config: params.require(:config).permit!
    )
  end

  def update_params
    { config: params.require(:config).permit! }
  end
end
