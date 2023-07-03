class RefreshUserGroupsWorker
  include Sidekiq::Worker

  sidekiq_options retry: 1, queue: :interactive, lock: :until_and_while_executing, on_conflict: :reject, lock_ttl: 2.hours
  

  def perform(product_id, options = {})
    product = Product.active.find_by_id(product_id)
    return unless product
    options = options.with_indifferent_access
    full_refresh = options['refresh']
    delete_user_groups = options['delete_user_groups']

    product.query_connection do |connection|
      connection.transaction do
        
        scores = product.scores
        if full_refresh
          RefreshWorker.perform_async(scores.ids, true , true)
        else
          Refreshers::UserGroups.new(product, connection, full_refresh: false, delete_user_groups: delete_user_groups).refresh
        #   scores.each { |score|
        #   Logging::ApiLogger.log(channel: 'RefreshUserGroupsWorker', direction: 'up', payload: "Running RefreshUserGroupsWorker for score_ids=#{score.id} starting", response_code: "Starting #{Time.now}", account_id: nil, score_id: score.id,  response:"")
        #   # Refreshers::ProfileUsers.new(score, connection).refresh
        #   # Refreshers::UserScore.new(score, connection).refresh
        #   Refreshers::GroupScore.new(score, connection).refresh
        #   Logging::ApiLogger.log(channel: 'RefreshUserGroupsWorker', direction: 'up', payload: "Running RefreshUserGroupsWorker for score_ids=#{score.id} ending", response_code: "Starting #{Time.now}", account_id: nil, score_id: score.id,  response:"")
        # }
          
        end
      end
    end
  end
end