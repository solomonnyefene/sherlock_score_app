class RefreshUserGroupsWorker
  include Sidekiq::Worker

  sidekiq_options lock: :until_executed

  def perform(product_id, options = {})
    product = Product.active.find_by_id(product_id)
    return unless product

    full_refresh = options['refresh']

    product.query_connection do |connection|
      connection.transaction do
        Refreshers::UserGroups.new(product, connection, full_refresh: full_refresh).refresh

        product.scores.each do |score|
          if full_refresh
            RefreshWorker.perform_async(score.id)
          else
            Refreshers::GroupScore.new(score, connection).refresh
          end
        end
      end
    end
  end
end
