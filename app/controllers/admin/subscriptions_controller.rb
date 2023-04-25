module Admin
  class SubscriptionsController < Admin::ApplicationController
    # To customize the behavior of this controller,
    # you can overwrite any of the RESTful actions. For example:
    #
    # def index
    #   super
    #   @resources = Subscription.
    #     page(params[:page]).
    #     per(10)
    # end


    def destroy
      subscription = Subscription.find(params[:id])
      user = subscription&.account&.users&.first
      subscription.cancel(user) if user.present?
      redirect_to admin_subscription_path(subscription), notice: "Successfully Cancelled"
    end

    # Define a custom finder by overriding the `find_resource` method:
    # def find_resource(param)
    #   Subscription.find_by!(slug: param)
    # end

    # disable 'new' link -- action is one of new, edit, show, destroy.
    def valid_action?(name, resource = resource_class)
      %w[new].exclude?(name.to_s) && super
    end
  end
end
