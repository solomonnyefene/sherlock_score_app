module Billing
  class EventsController < ApplicationController
    protect_from_forgery except: :create

    before_action :validate_signature!

    def create
      if subscription.update(update_params)
        head :ok
      else
        render_error status: 400, messages: subscription.errors.full_messages
      end
    rescue Stripe::APIConnectionError, Stripe::StripeError => e
      log(e.message, :error)
      head :bad_gateway
    end

    private

    def validate_signature!
      Stripe::Webhook.construct_event(
        payload, signature, ENV['STRIPE_WEBHOOK_SECRET']
      )
    rescue JSON::ParserError => e
      render json: { status: 400, messages: ['Invalid payload'] }, status: 400
    rescue Stripe::SignatureVerificationError => e
      render json: { status: 403, messages: ['Invalid signature'] }, status: 403
    end

    def payload
      @payload ||= request.body.read
    end

    def signature
      @signature ||= request.env['HTTP_STRIPE_SIGNATURE']
    end

    def event
      @event ||= Stripe::Event.retrieve(params[:id])
    end

    def stripe_subscription_id
      @stripe_subscription_id ||= event.data.object.id
    end

    def stripe_subscription
      @stripe_subscription ||= Stripe::Subscription.retrieve(stripe_subscription_id)
    end

    def subscription
      @subscription ||= Subscription.find(stripe_subscription.id)
    end

    def update_params
      {
        status: stripe_subscription.status,
        stripe_subscription_item_id: stripe_subscription.items.data[0].id,
        stripe_plan_id: stripe_subscription.plan.id
      }
    end
  end
end
