class ActivationHtml
  def initialize(activation)
    self.activation = activation
  end

  def call
    return "" unless activation
    [activation.intro_html]
      .concat(active_steps.map(&:description_html))
      .reject(&:blank?)
      .join("\n")
  end

  private

    attr_accessor :activation

    delegate :activation_steps, to: :activation

    def active_steps
      activation_steps.select(&:active?)
    end
end
