class RefreshUserGroupsWorker
  include Sidekiq::Worker
  include Sidekiq::Benchmark::Worker

  def perform(product_id, options = {})
    product = Product.find(product_id)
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
