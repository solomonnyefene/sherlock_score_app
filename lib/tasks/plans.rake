namespace :plans do
  desc "Seed the database with the default plan data"
  task default_plans: :environment do
    Plan.destroy_all
    Plan.find_or_create_by(name: 'Watson').tap do |plan|
      plan.pricing_plans.create(amount_in_cents: 129_00, interval: 'month', stripe_plan_id: 'watson_monthly')
      plan.pricing_plans.create(amount_in_cents: 1548_00, interval: 'year', stripe_plan_id: 'watson_annual')
      plan.pricing_plans.create(amount_in_cents: 8_00, interval: 'overage', stripe_plan_id: 'watson_overage')
      plan.plan_limits.create(name: :alerts, value: 15)
      plan.plan_limits.create(name: :mtu, value: 1_000)
      plan.plan_limits.create(name: :scores, value: 5)
      plan.plan_limits.create(name: :segments, value: 10)
    end

    Plan.find_or_create_by(name: 'Mycroft').tap do |plan|
      plan.pricing_plans.create(amount_in_cents: 199_00, interval: 'month', stripe_plan_id: 'mycroft_monthly')
      plan.pricing_plans.create(amount_in_cents: 2388_00, interval: 'year', stripe_plan_id: 'mycroft_annual')
      plan.pricing_plans.create(amount_in_cents: 6_00, interval: 'overage', stripe_plan_id: 'mycroft_overage')
      plan.plan_limits.create(name: :alerts, value: 15)
      plan.plan_limits.create(name: :mtu, value: 2_500)
      plan.plan_limits.create(name: :scores, value: 10)
      plan.plan_limits.create(name: :segments, value: 20)
    end

    Plan.find_or_create_by(name: 'Sherlock').tap do |plan|
      plan.pricing_plans.create(amount_in_cents: 599_00, interval: 'month', stripe_plan_id: 'sherlock_monthly')
      plan.pricing_plans.create(amount_in_cents: 7188_00, interval: 'year', stripe_plan_id: 'sherlock_annual')
      plan.pricing_plans.create(amount_in_cents: 4_00, interval: 'overage', stripe_plan_id: 'sherlock_overage')
      plan.plan_limits.create(name: :alerts, value: 0)
      plan.plan_limits.create(name: :mtu, value: 10_000)
      plan.plan_limits.create(name: :scores, value: 20)
      plan.plan_limits.create(name: :segments, value: 0)
    end
  end

  desc "Seed the new plans"
  task new_plans: :environment do
    create_basic_plan
    create_pro_plan
    create_enterprise_plan
  end

  def create_basic_plan
    plan = Plan.find_or_create_by(name: 'Basic')
    plan.update!(description: 'Ideal for startups just getting started with product engagement scoring.')

    pricing_plan = plan.pricing_plans.where(
      amount_in_cents: 199_00,
      interval: 'month',
      stripe_plan_id: 'basic_monthly'
    ).first_or_create

    pricing_plan.plan_licenses.where(
      name: 'Basic Seats Monthly',
      stripe_plan_id: 'basic_seats_monthly',
      threshold: 3,
      unit_price_in_cents: 35_00
    ).first_or_create

    pricing_plan.plan_licenses.where(
      name: 'Basic MAUs Monthly',
      stripe_plan_id: 'basic_mau_monthly',
      threshold: 5,
      unit_price_in_cents: 5_00
    ).first_or_create

    pricing_plan = plan.pricing_plans.where(
      amount_in_cents: 1910_40,
      interval: 'year',
      stripe_plan_id: 'basic_annual'
    ).first_or_create

    pricing_plan.plan_licenses.where(
      name: 'Basic Seats Annual',
      stripe_plan_id: 'basic_seats_annual',
      threshold: 3,
      unit_price_in_cents: 420_00
    ).first_or_create

    pricing_plan.plan_licenses.where(
      name: 'Basic MAUs Annual',
      stripe_plan_id: 'basic_mau_annual',
      threshold: 5,
      unit_price_in_cents: 60_00
    ).first_or_create

    plan.plan_limits.where(name: :actions, value: 5).first_or_create
    plan.plan_limits.where(name: :mtu, value: 5).first_or_create
    plan.plan_limits.where(name: :scores, value: 2).first_or_create
    plan.plan_limits.where(name: :segments, value: 5).first_or_create
  end

  def create_pro_plan
    plan = Plan
      .where(
         description: 'For growing companies looking to use product engagement to find PQLs and reduce churn.',
         name: 'Pro'
    ).first_or_create

    pricing_plan = plan.pricing_plans.where(
      amount_in_cents: 499_00,
      interval: 'month',
      stripe_plan_id: 'pro_monthly'
    ).first_or_create!

    pricing_plan.plan_licenses.where(
      name: 'Pro Seats Monthly',
      stripe_plan_id: 'pro_seats_monthly',
      threshold: 7,
      unit_price_in_cents: 35_00
    ).first_or_create

    pricing_plan.plan_licenses.where(
      name: 'Pro MAUs Monthly',
      stripe_plan_id: 'pro_mau_monthly',
      threshold: 100,
      unit_price_in_cents: 5_00
    ).first_or_create

    pricing_plan = plan.pricing_plans.where(
      amount_in_cents: 4798_40,
      interval: 'year',
      stripe_plan_id: 'pro_annual'
    ).first_or_create

    pricing_plan.plan_licenses.where(
      name: 'Pro Seats Annual',
      stripe_plan_id: 'pro_seats_annual',
      threshold: 7,
      unit_price_in_cents: 420_00
    ).first_or_create

    pricing_plan.plan_licenses.where(
      name: 'Pro MAUs Annual',
      stripe_plan_id: 'pro_mau_annual',
      threshold: 100,
      unit_price_in_cents: 60_00
    ).first_or_create

    plan.plan_limits.where(name: :actions, value: 10).first_or_create
    plan.plan_limits.where(name: :mtu, value: 100).first_or_create
    plan.plan_limits.where(name: :scores, value: 5).first_or_create
    plan.plan_limits.where(name: :segments, value: 10).first_or_create
    plan.plan_limits.where(name: :premium_actions, value: 1).first_or_create
    plan.plan_limits.where(name: :premium_connections, value: 1).first_or_create
    plan.plan_limits.where(name: :stories, value: 1).first_or_create
  end

  def create_enterprise_plan
    plan = Plan
      .where(
        description: 'Take your product engagement scoring to the next level.',
        name: 'Enterprise'
      ).first_or_create

    plan.pricing_plans.where(
      amount_in_cents: 0,
      interval: 'month',
      stripe_plan_id: 'enterprise_monthly'
    ).first_or_create

    plan.pricing_plans.where(
      amount_in_cents: 0,
      interval: 'year',
      stripe_plan_id: 'enterprise_annual'
    ).first_or_create!

    plan.plan_limits.where(name: :actions, value: 0).first_or_create
    plan.plan_limits.where(name: :mtu, value: 0).first_or_create
    plan.plan_limits.where(name: :scores, value: 0).first_or_create
    plan.plan_limits.where(name: :segments, value: 0).first_or_create
    plan.plan_limits.where(name: :premium_actions, value: 1).first_or_create
    plan.plan_limits.where(name: :premium_connections, value: 1).first_or_create
    plan.plan_limits.where(name: :stories, value: 1).first_or_create
    plan.plan_limits.where(name: :manager, value: 1).first_or_create
  end
end
