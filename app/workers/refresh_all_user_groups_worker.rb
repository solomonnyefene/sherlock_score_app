class RefreshAllUserGroupsWorker
  include Sidekiq::Worker

  def perform
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        RefreshUserGroupsWorker.perform_async(product.id)
      end
    end
  end
end
