namespace :setup do
  TEST_USER_ARGS = %i[product_id].freeze

  desc 'Set up a test user for development'
  task :test_user, TEST_USER_ARGS => :environment do |_task, args|
    product_id = args[:product_id]
    account = Account.new(
      km_account_id: 419,
      integrated_segment: true
    )
    account.save

    product = Product.create(
      account_id: account.id,
      km_product_id: product_id,
      km_auth_token: '123',
      reporting_database: "score_data_#{product_id}",
      km_key: '123',
      timezone: 'UTC'
    )

    user = User.new(
      email: 'test@example.com',
      role: 'owner'
    )

    user.password = 'test1234'
    user.save
    user.account_ids = [account.id]
    user.save
  end
end
