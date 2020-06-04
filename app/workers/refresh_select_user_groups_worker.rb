class RefreshSelectUserGroupsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.find(product_ids).active.find_in_batches.each do |batch|
      batch.each do |product|
        RefreshUserGroupsWorker.perform_async(product.id)
      end
    end
  end
end
