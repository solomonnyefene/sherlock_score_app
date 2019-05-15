class App::PlansController < AuthenticatedController
  def index
    @plans = Plan.all
  end
end
