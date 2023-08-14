module App
  class WorkflowsController < KmAuthenticatedController
    load_and_authorize_resource :product, parent: true, only: %i[create index update]

    respond_to :json

    def index; end

    def show; end

    def create
      @workflow = Workflow.create(
        workflow_params.merge(product_id: product.id)
      )
      if @workflow.valid?
        respond_with @workflow, status: 201
      else
        render_error messages: @workflow.full_error_messages, status: 400
      end
    end

    def update
      workflow.update(workflow_params)
      if workflow.valid?
        respond_with workflow
      else
        render_error messages: workflow.full_error_messages, status: 400
      end
    end

    def destroy
      authorize! :destroy, alert
      alert.destroy
    end

    private

      attr_accessor :product

      def alert
        @alert ||= begin
            return product.alerts.find(params[:id]) if product
            Alert.find(params[:id]).tap do |record|
              authorize! :read, record
            end
          end
      end

      def workflow
        @workflow ||= Workflow.from_alert(alert)
      end

      helper_method :workflow

      def workflows
        @workflows ||= product.alerts.includes(:target).where.not(targets: { name: :email })
      end

      helper_method :workflows

      def workflow_params
        params.require(:workflow).permit(
          alert: %i[
            activation_id
            filter_type
            frequency
            live
            name
            new_user_action
            scope
            score_id
            segment_id
            intercom_tag_ids
          ].push(
            activation_filter: {},
            custom_filter: {},
            display_traits: [],
            score_filter: {},
          ),
          target: [
            :connection_authorization_id,
            :name,
            detail: {},
          ],
        )
      end
  end
end
