class HomeController < KmAuthenticatedController
  def index
    @product = @current_user.products.first
    @account = @product.account
    @subscription = @account.subscription
  end
end
