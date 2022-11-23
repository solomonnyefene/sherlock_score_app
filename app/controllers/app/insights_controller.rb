class App::InsightsController < ApplicationController
    def index
        alert_ids = current_product.alert_ids
        puts alert_ids
        per_page = 20
        @offset = 0
    
        if params[:page].present?
          @offset = (params[:page].to_i - 1) * per_page
        end
    
        @target_executions ||= current_product.query do |query|
          res = query.insights(
            alert_id: alert_ids,
            status: params[:status],
            **sort_params,
            limit: per_page,
            offset: @offset
          ).all
          res.map{ |r| TargetExecution.new(r) }
        end
      end


      private

      def all_alerts
        @alerts ||= current_product.alert_ids
      end
end
