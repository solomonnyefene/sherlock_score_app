class StaleHomeFeedDeletionWorker
    include Sidekiq::Worker
    def perform(product_id)
        prod = Product.find(product_id)
        prod.query do |query|
            query.misc.delete_stale_home_feeds
        end
    end
end