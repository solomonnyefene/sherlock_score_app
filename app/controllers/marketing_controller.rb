class MarketingController < ApplicationController
  def home
    if current_user
      redirect_to '/dashboard'
    end
  end
end
