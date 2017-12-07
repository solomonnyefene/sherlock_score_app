class HomeController < KmAuthenticatedController
  def index
    @product = @current_user.products.first
  end
end
