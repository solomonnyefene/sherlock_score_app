class HomeFeedWorker
    include Sidekiq::Worker
    def perform(product_id, payload)
        prod = Product.find(product_id)
        prod.query do |query|
            result =  query.misc.create_home_feed_entry(payload)
        end
        ActionCable.server.broadcast "home_feed_channel_#{product_id}", message: payload
    end
end