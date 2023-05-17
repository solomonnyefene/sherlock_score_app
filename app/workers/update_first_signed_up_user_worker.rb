class UpdateFirstSignedUpUserWorker
    include Sidekiq::Worker
  
    def perform(product_ids = [])
      products = product_ids.present? ?  Product.active.find(product_ids) : Product.active
      if products.length > 1
        products.each do |product|
          UpdateFirstSignedUpUserWorker.perform_async([product.id])
        end
      else
        products.first.update_first_signed_up_user
      end
    end
  end
  