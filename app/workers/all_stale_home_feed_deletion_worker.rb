class AllStaleHomeFeedDeletionWorker
    include Sidekiq::Worker
    def perform(product_id)
       Product.active.each do |prod|
        StaleHomeFeedDeletionWorker.perform_async(prod.id)
       end
    end
end