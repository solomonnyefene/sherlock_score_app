class HomeFeedWorker
    include Sidekiq::Worker
    def perform(params)
        params =  params.with_indifferent_access
        product_id = params[:product_id]
        payload = params[:payload]
        prod = Product.find(product_id)
        prod.query do |query|
            puts "Writing #{payload}"
            result =  query.misc.create_home_feed_entry(payload)
        end
        ActionCable.server.broadcast "home_feed_channel_#{product_id}", message: payload
    end
end