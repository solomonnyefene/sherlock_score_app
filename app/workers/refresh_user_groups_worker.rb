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
        scores = product.scores
        if full_refresh
          RefreshWorker.perform_async(scores.ids)
        else
          scores.each { |score|
          Logging::ApiLogger.log(channel: 'RefreshUserGroupsWorker', direction: 'up', payload: "Running RefreshUserGroupsWorker for score_ids=#{score.id} starting", response_code: "Starting #{Time.now}", account_id: nil, score_id: score.id,  response:"")
<<<<<<< HEAD
          Refreshers::GroupScore.new(score, connection).refresh
          Logging::ApiLogger.log(channel: 'RefreshUserGroupsWorker', direction: 'up', payload: "Running RefreshUserGroupsWorker for score_ids=#{score.id} ending", response_code: "Starting #{Time.now}", account_id: nil, score_id: score.id,  response:"")
        }
          
=======
          Refreshers::GroupScore.new(score, connection).refresh }
          Logging::ApiLogger.log(channel: 'RefreshUserGroupsWorker', direction: 'up', payload: "Running RefreshUserGroupsWorker for score_ids=#{score.id} ending", response_code: "Starting #{Time.now}", account_id: nil, score_id: score.id,  response:"")
>>>>>>> main
        end
      end
    end
  end
end