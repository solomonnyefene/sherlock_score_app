class App::PlansController < AuthenticatedController
  def index
    @monthly_plans = PricingPlan.live.monthly.all
    @annual_plans = PricingPlan.live.annual.all
  end
end
