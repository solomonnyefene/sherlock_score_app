class App::InsightsController < ApplicationController
    def show
        alert_id = params[:id]
        per_page = 20
        @offset = 0
    
        if params[:page].present?
          @offset = (params[:page].to_i - 1) * per_page
        end
        alert = Alert.find(alert_id)
        puts "THIS IS ALERT SCOPE #{alert.scope}"
        @insights ||= alert.product.query do |query|
          res = query.insights(
            alert_id: alert_id,
            status: params[:status],
            # **sort_params,
            scope: alert.scope,
            limit: per_page,
            offset: @offset
          ).all


          new_res = res.map do |item|
            puts "THIS IS ITEM"
            puts item.inspect
            group_name = query.groups(
              group_id: item["group_id"],
              profile_only: false,
              respect_blacklist: false,
              include: { name: true }
            ).pluck_first('name')
            puts "THIS IS GROUP NAME"
            puts group_name
            item["account_name"] = group_name
            item
            
          end
          new_res.map{ |r| ActionInsight.new(r) }
        end


        
        render json: @insights
      end


end
