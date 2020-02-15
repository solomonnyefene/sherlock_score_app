require 'rails_helper'

RSpec.describe Segment, type: :model do
  describe 'when the Account Limit is reached' do
    let(:account) do
      create(:account).tap do |a|
        a.build_account_limit(segments: 1)
      end
    end
    let(:product) { create :product, account: account, timezone: 'UTC' }
    let!(:existing) { create :segment, product: product }

    it 'raises an error on create' do
      segment = build(:segment, product: product)
      segment.valid?
      expect(segment.errors[:limit])
        .to eq(['has been reached. Please upgrade your plan'])
    end
  end
end
