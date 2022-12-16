class App::InsightsController < ApplicationController
    def show
        alert_id = params[:id]
        per_page = params[:per_page] || 20
        @offset = 0
    
        if params[:page].present?
          @offset = (params[:page].to_i - 1) * per_page
        end
        alert = Alert.find(alert_id)
        @insights ||= alert.product.query do |query|
          res = query.insights(
            alert_id: alert_id,
            status: params[:status],
            # **sort_params,
            scope: alert.scope == "account" ? "group" :  alert.scope ,
            limit: per_page,
            offset: @offset
          ).all


       
          res.map{ |r| ActionInsight.new(r) }
        end

        @insights_summary ||=  alert.product.query do |query|
          query.insights_summary( 
            alert_id: alert_id,
            status: params[:status],
            # **sort_params,
            scope: alert.scope == "account" ? "group" :  alert.scope ,
            ).first&.symbolize_keys
        end

        
        render json: {results: @insights, summary: @insights_summary}
      end



     


end
