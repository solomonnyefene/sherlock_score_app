class DeleteGroupsWorker
  include Sidekiq::Worker

  sidekiq_options retry: 1, queue: :interactive, lock: :until_and_while_executing, on_conflict: :reject,  lock_ttl: 2.hours
  

  def perform(product_id, options = {})
    product = Product.find_by_id(product_id)
    return unless product
    product.query_connection do |connection|
        Refreshers::UserGroups.new(product, connection, full_refresh: false).delete_and_refresh_groups
    end
  end
end