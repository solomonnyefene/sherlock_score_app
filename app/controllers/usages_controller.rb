class UsagesController < KmAuthenticatedController
  load_and_authorize_resource :product

  def show
    @mau = @product.query do |query|
      query.misc.count_all_users_within_lookback(lookback: 30)
    end

    @account = @product.account
  end
end
