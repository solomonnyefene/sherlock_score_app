module App
  class ActivationPreviewsController < AuthenticatedController
    include ActivationParams

    load_and_authorize_resource :activation, parent: true

    def create
      @activation.attributes = activation_params
      @html = ActivationHtml.new(@activation).call
    end
  end
end
