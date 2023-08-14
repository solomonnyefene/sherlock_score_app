class MarketingController < ApplicationController
  def home
    if user_signed_in?
      score = current_user.default_score&.score || current_user.products&.first&.scores&.first
      destination = score ? "/scores/#{score.id}/dashboard" : "/scores/new"

      redirect_to destination
    else
      if Gatekeeper.enabled?(:auth0)
        redirect_post("/destinations/auth/auth0", options: { authenticity_token: :auto })
      else
        redirect_to new_user_session_url
      end
    end
  end

  def connect_segment
    if !current_user || current_user.products.count == 0
      redirect_to(root_path) && return
    end

    @account = current_user.accounts.first
    @product = current_user.products.first
  end

  def connect_segment_success
    if !current_user || current_user.products.count == 0
      redirect_to(root_path) && return
    end

    @product = current_user.products.first
    @account = @product.account
    @account.update(integrated_segment: true)
    track_events
    redirect_to "/dashboard"
  end

  private

    def users
      @account.users
    end

    def track_events
      InternalSegmentTracker.connected_to_segment(users.map(&:email))
    end
end
