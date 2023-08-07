class App::HomeFeedController < KmAuthenticatedController
    load_resource :product
    def index
        filters =  {}
        filters[:page] = params[:page]
        filters[:size] = params[:size]
        @feeds = @product.query do |query|
            query.home_feed(filters).all
        end 
    end

    def filters
        HomeFeed.new(product_id: @product.filters)
    end
end
