class HomeFeed
    attr_accessor :product_id, :query
    def initialize(params)
        self.product_id = params[:product_id]
        Product.find(product_id).query do |query|
            self.query = query 
        end
        raise "blank_query" unless query.present?
    end

    def create(payload)
        HomeFeedWorker.perform_async(self.product_id, payload)
    end

    def delete_stale_feed
        query.misc.delete_stale_home_feeds
    end
end
