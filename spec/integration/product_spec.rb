require 'rails_helper'

RSpec.describe Product do
  describe '.active' do
    let(:active_product) { create :product }
    let!(:active_subscription) do
      create :subscription, account: active_product.account
    end
    let(:expired_product) { create :product }
    let!(:expired_trial) do
      create :subscription,
             account: expired_product.account,
             status: :trialing,
             trial_end: 1.day.ago
    end
    let(:trial_product) { create :product }
    let!(:trial) do
      create :subscription,
             account: trial_product.account,
             status: :trialing,
             trial_end: 1.day.from_now
    end

    subject { Product.active }

    it 'returns the active and trialing products' do
      expect(subject).to eq [active_product, trial_product]
    end
  end
end
