class SubscriptionsController < KmAuthenticatedController
  load_and_authorize_resource :account, parent: true

  before_action :log_stripe_errors, if: :no_stripe_key?

  rescue_from Stripe::StripeError, with: :stripe_error

  def create
    stripe_subscription = Stripe::Subscription.create(create_params)
    subscription.update(
      pricing_plan: pricing_plan,
      status: 'active',
      stripe_subscription_id: stripe_subscription.id,
    )
    stripe_subscription.items.data.each do |item|
      subscription.subscription_items.create(
        plan_license: PlanLicense.where(stripe_plan_id: item.plan.id).first,
        pricing_plan: PricingPlan.where(stripe_plan_id: item.plan.id).first,
        stripe_id: item.id,
        stripe_plan_id: item.plan.id
      )
    end

    account_limit = account.account_limit || account.build_account_limit
    account_limit.update!(
      actions: subscription.pricing_plan.plan.plan_limits.where(name: :actions).first&.value || 5,
      mtu: subscription.pricing_plan.plan_licenses.where("stripe_plan_id LIKE '%mau%'").first&.threshold || 3,
      premium_actions: subscription.pricing_plan.plan.plan_limits.where(name: :premium_actions).first&.value || 0,
      premium_connections: subscription.pricing_plan.plan.plan_limits.where(name: :premium_connections).first&.value || 0,
      scores: subscription.pricing_plan.plan.plan_limits.where(name: :scores).first&.value || 2,
      seats: subscription.pricing_plan.plan_licenses.where("stripe_plan_id LIKE '%seats%'").first&.threshold || 5,
      segments: subscription.pricing_plan.plan.plan_limits.where(name: :segments).first&.value || 5,
      stories: subscription.pricing_plan.plan.plan_limits.where(name: :stories).first&.value || 0
    )

    if subscription.errors.any?
      render_error status: 400, message: subscription.errors.full_messages
    end
  end

  def update
    stripe_subscription = Stripe::Subscription.update(
      subscription.stripe_subscription_id,
      SubscriptionParams.update(pricing_plan: pricing_plan, subscription: subscription)
    )
    subscription.pricing_plan_id = params[:plan_id]
    subscription.subscription_items.destroy
    stripe_subscription.items.data.each do |item|
      subscription.subscription_items.create(
        plan_license: PlanLicense.where(stripe_plan_id: item.plan.id).first,
        pricing_plan: PricingPlan.where(stripe_plan_id: item.plan.id).first,
        stripe_id: item.id,
        stripe_plan_id: item.plan.id
      )
    end

    unless subscription.save
      render_error status: 400, messages: subscription.errors.full_messages
    end

    account_limit = account.account_limit || account.build_account_limit
    account_limit.update!(
      actions: subscription.pricing_plan.plan.plan_limits.where(name: :actions).first&.value || 5,
      mtu: subscription.pricing_plan.plan_licenses.where("stripe_plan_id LIKE '%mau%'").first&.threshold || 3,
      premium_actions: subscription.pricing_plan.plan.plan_limits.where(name: :premium_actions).first&.value || false,
      premium_connections: subscription.pricing_plan.plan.plan_limits.where(name: :premium_connections).first&.value || 0,
      scores: subscription.pricing_plan.plan.plan_limits.where(name: :scores).first&.value || 2,
      seats: subscription.pricing_plan.plan_licenses.where("stripe_plan_id LIKE '%seats%'").first&.threshold || 5,
      segments: subscription.pricing_plan.plan.plan_limits.where(name: :segments).first&.value || 5,
      stories: subscription.pricing_plan.plan.plan_limits.where(name: :stories).first&.value || false
    )
  end

  def destroy
    Stripe::Subscription.delete(subscription.stripe_subscription_id)

    emails = account&.users&.pluck(:email)

    transaction = ActiveRecord::Base.transaction do
      subscription.update(status: 'canceled')
      account.accounts_users.destroy_all
      current_user.destroy
    end

    if transaction
      Devise.sign_out_all_scopes ? sign_out : sign_out(:user)

      InternalSegmentTracker.canceled(emails)

      redirect_to after_sign_out_path_for(:user), notice: 'Your account has been successfully cancelled. We hope to see you again soon.'
    else
      render_error status: 400, messages: subscription.errors.full_messages + current_user.errors.full_messages
    end
  end

  private

  attr_reader :account

  def create_params
    SubscriptionParams
      .update(pricing_plan: pricing_plan, subscription: subscription)
      .merge({
        customer: account.subscription.stripe_customer_id,
        coupon: params[:coupon]
      }.compact)
  end

  def log_stripe_errors
    logger.error "Stripe error: No secret key set. key=#{ENV['STRIPE_SECRET_API_KEY'].inspect}"
  end

  def pricing_plan
    @pricing_plan ||= PricingPlan.find(params[:plan_id])
  end

  def no_stripe_key?
    ENV['STRIPE_SECRET_API_KEY'].blank?
  end

  def stripe_error(exception)
    log("Stripe error: #{exception.message}", :error)
    render_error status: 400, messages: [exception.message]
  end

  def subscription
    @subscription ||= account.subscription
  end
end
