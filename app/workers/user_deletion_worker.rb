class UserDeletionWorker
  include Sidekiq::Worker

  def perform(product_id, user_id)
    product = Product.find(product_id)

    product.query do |query|
      query.privacy.delete_user(user_id)
    end
  end
end
