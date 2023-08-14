module App
  class RegistrationsController < KmAuthenticatedController
    def create
      Subscription.create(account: current_user.accounts.first, **subscription_params)
      current_user.update(params.permit(:role, :company))
    end

    private

      def subscription_params
        { status: "trialing", trial_end: 17.days.from_now }
      end
  end
end
