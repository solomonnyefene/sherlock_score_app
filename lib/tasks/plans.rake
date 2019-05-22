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
      plan.plan_limits.create(name: :alerts, value: 10_000)
      plan.plan_limits.create(name: :mtu, value: 10_000)
      plan.plan_limits.create(name: :scores, value: 20)
      plan.plan_limits.create(name: :segments, value: 10_000)
    end
  end
end
