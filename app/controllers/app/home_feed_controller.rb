class App::HomeFeedController < KmAuthenticatedController
    load_resource :product
    def index
        filters =  {}
        filters[:page] = params[:page]
        filters[:size] = params[:size]
        filters[:scope] = params[:scope]
        filters[:alert_id] = params[:alert_id]
        filters[:filter] = params[:filter]
        @feeds = @product.query do |query|
            query.home_feed(filters).all
        end 
    end

    def filters
        scope = params[:scope]
        @filters = @product.query do |query|
            query.misc.home_feed_filters(scope)
        end 
        @filters.map  do |f|
            f[:icon] = HomeFeed.get_icon(f)
        end
        
        render json: @filters.as_json, status: :ok
    end
end
