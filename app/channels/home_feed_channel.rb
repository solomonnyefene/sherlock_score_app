class HomeFeedChannel < ApplicationCable::Channel
  def subscribed
    stream_from "home_feed_channel_#{current_user.product_ids.first}"
  end

  def unsubscribed
    # Any cleanup needed when channel is unsubscribed
  end
end
