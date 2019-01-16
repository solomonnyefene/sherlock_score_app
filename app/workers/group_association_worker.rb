class GroupAssociationWorker
  include Sidekiq::Worker

  def perform(product_id, options = {})
    product = Product.find(product_id)
    return unless product

    Refreshers::ImplicitGroups.refresh(product)
    Refreshers::UserGroups.refresh(product)

    if options['refresh']
      product.scores.pluck(:id).each do |score_id|
        RefreshWorker.perform_async(score_id)
      end
    end
  end
end
