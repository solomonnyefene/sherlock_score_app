class RefreshHomeAllScoresWorker
    include Sidekiq::Worker
    sidekiq_options queue: :interactive
    def perform

        # Product.active.find_in_batches.each do |batch|
        #     batch.each do |b|
        #         RefreshHomeScoresWorker.perform_async(product_id: b.id)
        #     end
        # end

        RefreshHomeScoresWorker.perform_async(product_id: 19)
    end
end
