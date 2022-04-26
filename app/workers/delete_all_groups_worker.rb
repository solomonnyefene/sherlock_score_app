class DeleteAllGroupsWorker
  include Sidekiq::Worker

  def perform
    Product.active.each do |product|
        DeleteGroupsWorker.perform_async(product.id)
    end
  end
end
