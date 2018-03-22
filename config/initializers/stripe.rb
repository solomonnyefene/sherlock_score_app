require 'stripe'

Stripe.api_key = ENV['STRIPE_SECRET_API_KEY']
Stripe.open_timeout = 30
Stripe.read_timeout = 80
