require 'rails_helper'

RSpec.describe AccountLimit, type: :model do
  it { should belong_to :account }

  describe '#limits' do
    let(:account) { create(:account) }
    let(:account_limit) { create(:account_limit, account: account) }
    let!(:product) { create(:product, account: account) }
    subject { account_limit.limits }

    it { should match(a_hash_including(actions: { count: 5, limited: false })) }
    it { should match(a_hash_including(mtu: { count: 5, limited: false })) }
    it { should match(a_hash_including(premium_actions: { limited: true })) }
    it { should match(a_hash_including(scores: { count: 2, limited: false })) }
    it { should match(a_hash_including(seats: { count: 3, limited: false })) }
    it { should match(a_hash_including(segments: { count: 5, limited: false })) }
    it { should match(a_hash_including(stories: { limited: true })) }

    describe 'when #premium_actions is true' do
      let(:account_limit) do
        create(:account_limit, account: account, premium_actions: true)
      end

      it { should match(a_hash_including(premium_actions: { limited: false })) }
    end

    describe 'when #stories is true' do
      let(:account_limit) do
        create(:account_limit, account: account, stories: true)
      end

      it { should match(a_hash_including(stories: { limited: false })) }
    end
  end
end
