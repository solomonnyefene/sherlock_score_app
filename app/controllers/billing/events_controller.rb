module Billing
  class EventsController < ApplicationController
    protect_from_forgery except: :create

    before_action :validate_signature!

    # http_basic_authenticate_with(
    #   name: ENV['STRIPE_WEBHOOOK_USERNAME'],
    #   password: ENV['STRIPE_WEBHOOOK_PASSWORD']
    # )

    def create
      # Process Stripe Events

      head :ok
    end

    private

    def validate_signature!
      event = Stripe::Webhook.construct_event(
        payload, sig_header, ENV['STRIPE_WEBHOOK_SECRET']
      )
    rescue JSON::ParserError => e
      render json: { status: 400, messages: ['Invalid payload'] }, status: 400
    rescue Stripe::SignatureVerificationError => e
      render json: { status: 403, messages: ['Invalid signature'] }, status: 403
    end

    def payload
      @payload ||= request.body.read
    end

    def event
      @event ||= JSON.parse(payload)
    end

    def signature
      @signature ||= request.env['HTTP_STRIPE_SIGNATURE']
    end
  end
end
