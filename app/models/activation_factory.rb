class ActivationFactory
  def initialize(product_or_score)
    @product_or_score = product_or_score
  end

  def user_activation(score_id)
    activations(score_id)&.user&.first
  end

  def group_activation(score_id)
    activations(score_id)&.account&.first
  end

  private

    def activations(score_id)
      score = if @product_or_score.is_a?(Product)
        @product_or_score.scores.where(id: score_id).first
              else
                @product_or_score
      end

      return unless score

      score.activations.where(score_id: score_id)
    end
end
