class HomeFeed
    attr_accessor :query
    def initialize(params)
        self.query = params[:query]
        raise "blank_query" unless query.present?
    end

    def create(payload)
        query.misc.create_home_feed_entry(payload)
        ActionCable.server.broadcast 'home_feed_channel', message: payload
    end

    def delete_stale_feed
        query.misc.delete_stale_home_feeds
    end
end
