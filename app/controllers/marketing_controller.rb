class MarketingController < ApplicationController
  def home
    if current_user
      redirect_to '/dashboard'
    end
  end

  def connect_segment
    if !current_user && current_user.products.count == 0
      redirect_to root_path
    end

    @product = current_user.products.first
  end
end
