class App::PlansController < AuthenticatedController
  def index
    @monthly_plans = PricingPlan.live.monthly.all
    @annual_plans = PricingPlan.live.annual.all
    @current_plan_id = current_account.subscription.pricing_plan_id
  end
end
