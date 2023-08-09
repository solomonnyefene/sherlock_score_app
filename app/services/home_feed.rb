class HomeFeed
    attr_accessor :product_id
    def initialize(params)
        self.product_id = params[:product_id]
    end

    def query
        @query ||=  Product.find(product_id).query do |query|
            @query = query 
        end 
        return @query
    end

    def filters
        query.misc.home_feed_filters
    end

    def create(payload)
        return unless Gatekeeper.enabled?(:home_feed, Product.find(self.product_id))
        HomeFeedWorker.perform_async(self.product_id, payload)
    end

    def delete_stale_feed
        query.misc.delete_stale_home_feeds
    end
end
