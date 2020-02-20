require 'rails_helper'

RSpec.describe AccountLimit, type: :model do
  it { should belong_to :account }

  describe '#limits' do
    let(:account) { create(:account) }
    let!(:product) { create(:product, account: account) }
    subject { create(:account_limit, account: account).limits }

    it { should match(a_hash_including(actions: { count: 5, limited: false })) }
    it { should match(a_hash_including(mtu: { count: 5, limited: false })) }
    it { should match(a_hash_including(scores: { count: 2, limited: false })) }
    it { should match(a_hash_including(seats: { count: 3, limited: false })) }
    it { should match(a_hash_including(segments: { count: 5, limited: false })) }
  end
end
