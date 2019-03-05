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
          score.product.query_connection do |connection|
            connection.transaction do
              Refreshers::GroupScore.new(score, connection).refresh
            end
          end
        end
      end
    end
  end
end
