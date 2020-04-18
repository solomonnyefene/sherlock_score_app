class ActivationHtml
  def initialize(activation)
    self.activation = activation
  end

  def call
    return '' unless activation
    [activation.intro_html]
      .concat(activation_steps.active.map(&:description_html))
      .join("\n")
  end

  private

  attr_accessor :activation

  delegate :activation_steps, to: :activation
end
