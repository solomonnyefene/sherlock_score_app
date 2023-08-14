class RefreshAllUserGroupsWorker
  include Sidekiq::Worker
  sidekiq_options queue: :interactive
  def perform
    Product.active.find_in_batches.each do |batch|
      batch.each do |product|
        Logging::ApiLogger.log(channel: "RefreshAllUserGroupsWorker", direction: "up", payload: "RefreshAllUserGroupsWorker complete product_id=#{product.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil,  response: "")
        RefreshUserGroupsWorker.perform_async(product.id)
      end
    end
  end
end
