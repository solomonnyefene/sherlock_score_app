module App
  class ActivationBlocksController < AuthenticatedController
    load_and_authorize_resource :activation, parent: true

    def show
      @activation_block = @activation.activation_block
    end

    def update
      @activation_block = @activation.activation_block
      @activation_block.update(content: activation_block_params[:steps])
    end

    private

    def activation_block_params
      params.permit!
    end
  end
end
