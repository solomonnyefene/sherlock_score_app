# == Schema Information
#
# Table name: scores
#
#  id                :bigint           not null, primary key
#  product_id        :bigint           not null
#  config            :json
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  name              :string(255)
#  lookback          :integer          not null
#  filter            :json
#  status            :string(255)      default("completed"), not null
#  status_message    :text(65535)
#  status_changed_at :datetime         not null
#  last_refreshed_at :datetime
#
require 'rails_helper'

RSpec.describe Score do
  describe 'with an event' do
    before { fixtures.event('visited site') }
    it_behaves_like :asynchronously_updatable_resources
  end

  it { should belong_to :product }
  it { should have_many :connections }
  it { should have_many :default_scores }
  it { should have_many :segments }

  describe 'validations' do
    it { should validate_presence_of :product }

    it 'limits lookback values' do
      should validate_inclusion_of(:lookback)
        .in_array([1, 7, 30])
        .with_message('must be one of 1, 7, 30')
    end

    describe 'with a valid FilterTree::ScoreConfig' do
      subject { build :score }

      it { should be_valid }
    end

    describe 'with an invalid FilterTree::ScoreConfig' do
      subject { build :score, config: { lookback: 'abc' } }

      it 'is invalid' do
        is_expected.not_to be_valid
      end
    end
  end

  describe '#default_for?' do
    let!(:default_score) { create :default_score, score: score, user: user }
    let(:score) { create :score }
    let(:user) { create :user }

    subject { score.default_for?(user) }

    it { should eq true }
  end

  describe 'when the Account Limit is reached' do
    let(:account) do
      create(:account).tap do |a|
        a.build_account_limit(scores: 1)
      end
    end
    let(:product) { create :product, account: account, timezone: 'UTC' }
    let!(:existing) { create :score, product: product }

    it 'raises an error on create' do
      score = build(:score, product: product)
      score.valid?
      expect(score.errors[:limit])
        .to eq(['has been reached. Please upgrade your plan'])
    end
  end
end
