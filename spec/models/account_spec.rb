# == Schema Information
#
# Table name: accounts
#
#  id                           :bigint           not null, primary key
#  created_at                   :datetime         not null
#  updated_at                   :datetime         not null
#  monthly_active_users_allowed :integer          default(10000), not null
#  scoring_profiles_allowed     :integer          default(3), not null
#  seats_allowed                :integer          default(20), not null
#  custom_segments_allowed      :integer          default(10), not null
#  integrated_segment           :boolean
#  received_data                :boolean          default(FALSE), not null
#  received_data_at             :datetime
#
require 'rails_helper'

RSpec.describe Account do
  it { expect(subject).to have_many :products }
  it { expect(subject).to have_many :accounts_users }
  it { expect(subject).to have_many(:users).through(:accounts_users) }

  describe 'scopes' do
    let!(:inactive_account) do
      subscription = create(:subscription, status: :unpaid)
      create(:account, subscription: subscription)
    end

    let!(:active_account) do
      subscription = create(:subscription, status: :active)
      create(:account, subscription: subscription)
    end

    describe '.active' do
      context 'when subscription is active' do
        it 'returns the account' do
          expect(Account.active).to include active_account
        end
      end

      context 'when subscription is inactive' do
        it 'omits the account' do
          expect(Account.active).to_not include inactive_account
        end
      end
    end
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
