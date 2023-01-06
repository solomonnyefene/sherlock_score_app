class AuthenticatedController < ApplicationController
  before_action :authenticate_user!
  helper_method :current_product, :current_account

  def current_product
    puts "FETCHING CURRENT PRODUCT>>>> #{current_user.inspect}"
    @current_product ||= current_user&.products&.first
    puts "FETCHING CURRENT PRODUCT>>>> #{@current_product.inspect}"
    @current_product
  end
  
  def current_account
    puts "FETCHING CURRENT ACCOUNT>>>>"
    @current_account ||= current_product&.account
    puts "FETCHING CURRENT PRODUCT>>>> #{@current_account.inspect}"
    @current_account
  end
end
