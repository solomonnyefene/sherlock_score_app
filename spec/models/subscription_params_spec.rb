require 'rails_helper'

RSpec.describe SubscriptionParams do
  describe '.update' do
    let(:previous_plan) do
      previous = create :plan, name: 'Basic'
      create :pricing_plan, plan: previous, stripe_plan_id: 'basic_monthly'
    end
    let!(:previous_licenses) do
      create :plan_license,
             pricing_plan: previous_plan,
             stripe_plan_id: 'basic_license'
    end
    let!(:licenses) do
      create :plan_license,
             pricing_plan: pricing_plan,
             stripe_plan_id: 'growth_license'
    end
    let(:pricing_plan) do
      create :pricing_plan, stripe_plan_id: 'growth_monthly'
    end
    let(:subscription) do
      create :subscription,
             pricing_plan: previous_plan,
             stripe_subscription_item_id: 'pricing_plan_stripe_item_id'
    end

    subject { described_class.update(pricing_plan: pricing_plan, subscription: subscription) }

    describe 'when subscription has a previous plan' do
      let(:subscription) do
        create :subscription,
               pricing_plan: previous_plan,
               stripe_subscription_item_id: 'pricing_plan_stripe_item_id'
      end

      describe 'when the subscription has no items' do
        it 'returns the updated params' do
          is_expected.to eq({
            items: [
              { id: 'pricing_plan_stripe_item_id', plan: 'growth_monthly' },
              { plan: 'growth_license', quantity: 1 }
            ]
          })
        end
      end

      describe 'when the new pricing plan has the same number of items as the old one' do
        let!(:items) do
          create :subscription_item,
                 pricing_plan: previous_plan,
                 stripe_id: 'pricing_plan_stripe_item_id',
                 stripe_plan_id: 'basic_monthly',
                 subscription: subscription

          create :subscription_item,
                 pricing_plan: previous_plan,
                 stripe_id: 'plan_license_stripe_item_id',
                 stripe_plan_id: 'basic_license',
                 subscription: subscription
        end

        it 'returns the updated params' do
          is_expected.to eq({
            items: [
              { id: 'pricing_plan_stripe_item_id', plan: 'growth_monthly' },
              { id: 'plan_license_stripe_item_id', plan: 'growth_license', quantity: 1 }
            ]
          })
        end
      end
    end

    describe 'when the subscription has no previous plan' do
      let(:subscription) do
        create :subscription,
               pricing_plan: nil,
               stripe_subscription_item_id: nil
      end

      it 'returns the new params' do
        is_expected.to eq({
          items: [
            { plan: 'growth_monthly' },
            { plan: 'growth_license', quantity: 1 }
          ]
        })
      end
    end
  end
end
