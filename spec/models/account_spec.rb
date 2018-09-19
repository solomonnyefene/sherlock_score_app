require 'rails_helper'

RSpec.describe Account do
  describe 'associations' do
    it { expect(subject).to have_many :products }
    it { expect(subject).to have_many :accounts_users }
    it { expect(subject).to have_many(:users).through(:accounts_users) }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :km_account_id }
  end

  describe '#tracking_status' do
    let(:account) { create(:account) }

    context 'when an account has no subscription' do
      before { account.subscription&.destroy }

      it 'is "trial"' do
        expect(account.tracking_status).to eq :trial
      end
    end

    context 'when subscription is on trial' do
      let!(:subscription) do
        create(:subscription, account: account, status: 'trialing')
      end

      it 'is "trial"' do
        expect(account.tracking_status).to eq :trial
      end
    end

    context 'when subscription is past due' do
      let!(:subscription) do
        create(:subscription, account: account, status: 'past_due')
      end

      it 'is "trial"' do
        expect(account.tracking_status).to eq :trial
      end
    end

    context 'when subscription is unpaid' do
      let!(:subscription) do
        create(:subscription, account: account, status: 'unpaid')
      end

      it 'is "trial"' do
        expect(account.tracking_status).to eq :trial
      end
    end

    context 'when subscription is cancelled' do
      let!(:subscription) do
        create(:subscription, account: account, status: 'canceled')
      end

      it 'is "cancelled"' do
        expect(account.tracking_status).to eq :cancelled
      end
    end

    context 'when subscription is active' do
      let!(:subscription) do
        create(:subscription, account: account, status: 'active')
      end

      it 'is "paid"' do
        expect(account.tracking_status).to eq :paid
      end
    end
  end
end
