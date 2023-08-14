class HomeFeed
    attr_accessor :product_id
    ICONS = {
        everything: "&#x1F440;",
        red_hot: "&#x1F525;",
        ice_code: "&#x2744;",
        new_user: "&#x1F476;",
        new_account: "&#x1F389;",
        fully_activated: "&#x1F4AA;",
        action: "&#x2705;"
    }.with_indifferent_access
    def initialize(params)
        self.product_id = params[:product_id]
    end

    def self.get_icon(payload)
        return ICONS[:action] if payload['channel_type'] == "alert"
        return ICONS[payload[:type]] || "" 
    end
    def query
        @query ||=  Product.find(product_id).query do |query|
            @query = query 
        end 
        return @query
    end

    def filters(scope)
        query.misc.home_feed_filters(scope)
    end

    def create(payload)
        return unless Gatekeeper.enabled?(:home_feed, Product.find(self.product_id))
        HomeFeedWorker.perform_async({product_id: self.product_id, payload: payload}.as_json)
    end

    def delete_stale_feed
        query.misc.delete_stale_home_feeds
    end
end
