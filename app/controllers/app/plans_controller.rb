class App::PlansController < AuthenticatedController
  def index
    @monthly_plans = PricingPlan.monthly.all
    @annual_plans = PricingPlan.annual.all
  end
end
