class App::HomeFeedController < KmAuthenticatedController
    load_resource :product
    def index
        @feeds = @product.query do |query|
            query.home_feed().all
        end 
    end
end
