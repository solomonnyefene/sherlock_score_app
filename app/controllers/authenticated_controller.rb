class AuthenticatedController < ApplicationController
  before_action :authenticate_user!

  def current_product
    @current_product ||= current_user&.products&.first
  end
  
  def current_account
    @current_account ||= current_product&.accounts&.first
  end
end
