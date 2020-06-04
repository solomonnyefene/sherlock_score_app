class RefreshSelectUserGroupsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.active.find(product_ids) do |product|
      RefreshUserGroupsWorker.perform_async(product.id)
    end
  end
end
