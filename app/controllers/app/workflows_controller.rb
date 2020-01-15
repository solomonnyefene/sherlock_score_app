module App
  class WorkflowsController < KmAuthenticatedController
    load_and_authorize_resource :product, parent: true, only: %i[index show]

    def index; end

    def show; end

    private

    attr_accessor :product

    def workflow
      @workflow = product.alerts.find(params[:id])
    end
    helper_method :workflow

    def workflows
      @workflows ||= product.alerts
    end
    helper_method :workflows
  end
end
