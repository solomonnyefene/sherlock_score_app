namespace :plans do
  desc "Seed the database with the default plan data"
  task default_plans: :environment do
    Plan.destroy_all
    Plan.find_or_create_by(name: 'Watson').tap do |plan|
      plan.pricing_plans.create(amount_in_cents: 129_00, interval: 'month', stripe_plan_id: 'watson_monthly')
      plan.pricing_plans.create(amount_in_cents: 1548_00, interval: 'year', stripe_plan_id: 'watson_annual')
      plan.pricing_plans.create(amount_in_cents: 8_00, interval: 'overage', stripe_plan_id: 'watson_overage')
    end

    Plan.find_or_create_by(name: 'Mycroft').tap do |plan|
      plan.pricing_plans.create(amount_in_cents: 199_00, interval: 'month', stripe_plan_id: 'mycroft_monthly')
      plan.pricing_plans.create(amount_in_cents: 2388_00, interval: 'year', stripe_plan_id: 'mycroft_annual')
      plan.pricing_plans.create(amount_in_cents: 6_00, interval: 'overage', stripe_plan_id: 'mycroft_overage')
    end

    Plan.find_or_create_by(name: 'Sherlock').tap do |plan|
      plan.pricing_plans.create(amount_in_cents: 599_00, interval: 'month', stripe_plan_id: 'sherlock_monthly')
      plan.pricing_plans.create(amount_in_cents: 7188_00, interval: 'year', stripe_plan_id: 'sherlock_annual')
      plan.pricing_plans.create(amount_in_cents: 4_00, interval: 'overage', stripe_plan_id: 'sherlock_overage')
    end
  end
end
