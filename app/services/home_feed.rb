class HomeFeed
    attr_accessor :query
    def initialize(params)
        self.query = params[:query]
        raise "blank_query" unless query.present?
    end

    def create(payload)
        query.misc.create_home_feed_entry(payload)
    end
end
