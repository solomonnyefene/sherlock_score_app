class App::HomeFeedController < KmAuthenticatedController
    load_resource :product
    def index
        filters = params[:filters] || {}
        @feeds = @product.query do |query|
            query.home_feed(filters).all
        end 
    end

    def filters
        HomeFeed.new(product_id: @product.filters

    end
end
