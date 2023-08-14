module Billing
  class EventsController < ApplicationController
    protect_from_forgery except: :create

    def create
      StripeEventWorker.perform_async(payload, signature, stripe_event_id)

      head :ok
    end

    private

      def stripe_event_id
        @stripe_event_id ||= params[:id]
      end

      def payload
        @payload ||= request.body.read
      end

      def signature
        @signature ||= request.env["HTTP_STRIPE_SIGNATURE"]
      end
  end
end
