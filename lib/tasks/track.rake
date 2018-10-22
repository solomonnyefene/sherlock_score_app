namespace :track do
  desc 'Make group calls for all users'
  task group: :environment do
    Object.send(:remove_const, Segment)
    require 'segment/analytics'
    analytics = Segment::Analytics.new(write_key: ENV['SEGMENT_WRITE_KEY'])

    User.all.each do |user|
      user.products.each do |product|
        account = product.account
        owner = AccountsUser.find_by(account: account, role: :owner)&.user

        analytics.group(user_id: user.email, group_id: product.id, traits: {
          'Account Name' => owner&.company,
          'Account Status': account.tracking_status.to_s,
          'Plan name': account&.subscription&.stripe_plan_id,
          createdAt: account.created_at.iso8601,
        }.compact)
      end
    end
  end

  desc 'Make identify calls for all users'
  task identify: :environment do
    Object.send(:remove_const, Segment)
    require 'segment/analytics'
    analytics = Segment::Analytics.new(write_key: ENV['SEGMENT_WRITE_KEY'])

    User.all.each do |user|
      analytics.identify(user_id: user.email, traits: {
        'Email' => user.email,
        'Name' => user.name,
        createdAt: user.created_at.iso8601,
      }.compact)
    end
  end
end
