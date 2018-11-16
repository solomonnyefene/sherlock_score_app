class AuthenticatedController < ApplicationController
  before_action :authenticate_user!
  helper_method :current_product, :current_account

  def current_product
    @current_product ||= current_user&.products&.first
  end
  
  def current_account
    @current_account ||= current_product&.account
  end
end
