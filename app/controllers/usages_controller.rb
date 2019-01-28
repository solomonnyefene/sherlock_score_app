class UsagesController < KmAuthenticatedController
  load_and_authorize_resource :product

  def show
    ReportingDB::Connection.for_product(@product) do |db|
      @mau = db.count_all_users_within_lookback(lookback: 30)
    end
    @account = @product.account
  end
end
