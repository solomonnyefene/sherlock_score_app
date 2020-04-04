module App
  class ActivationBlocksController < AuthenticatedController
    load_and_authorize_resource :activation

    def index
      @activation_block = @activation.activation_block
    end
  end
end
