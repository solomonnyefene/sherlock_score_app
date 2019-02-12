class ActivationFactory
  def initialize(product)
    @product = product
  end

  def user_activation(score_id)
    activations(score_id)&.user&.first
  end

  def group_activation(score_id)
    activations(score_id)&.account&.first
  end

  private

  def activations(score_id)
    score = @product.scores.where(id: score_id).first
    return unless score

    score.activations.where(score_id: score_id)
  end
end
