require 'rails_helper'

RSpec.describe AccountsUser do
  describe 'associations' do
    it { expect(subject).to belong_to :account }
    it { expect(subject).to belong_to :user }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :account_id }
    it { expect(subject).to validate_presence_of :user_id }
  end

  describe 'when the seats limit has been reached' do
    let!(:account_limit) { create :account_limit, account: account, seats: 1 }
    let!(:existing) { create :user, :registered }
    let(:account) { existing.accounts.first }
    let(:account_user) { build(:accounts_user, account: account, user: user) }
    let(:user) { create :user }

    subject { account_user }

    it { should be_invalid }

    it 'adds a limit error' do
      subject.valid?
      expect(subject.errors[:limit])
        .to include('has been reached. Please upgrade your plan')
    end
  end
end
