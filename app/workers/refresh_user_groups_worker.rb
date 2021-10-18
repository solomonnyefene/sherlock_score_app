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
          Logging::ApiLogger.log(channel: 'RefreshWorker', direction: 'internal', payload: score.to_s, response_code: score.to_s.to_s, account_id: nil, score_id: score,  response:score.to_s)
          Refreshers::ProfileUsers.new(score, connection).refresh
          Refreshers::UserScore.new(score, connection).refresh
          Refreshers::GroupScore.new(score, connection).refresh }
        end
      end
    end
  end
end
