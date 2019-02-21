class RefreshUserGroupsWorker
  include Sidekiq::Worker

  def perform(product_id, options = {})
    product = Product.find(product_id)
    return unless product

    Refreshers::UserGroups.refresh(product)

    product.scores.each do |score|
      if options['refresh']
        RefreshWorker.perform_async(score.id)
      else
        score.transaction do
          Refreshers::GroupScore.refresh(score)
        end
      end
    end
  end
end
