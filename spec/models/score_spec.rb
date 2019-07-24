require 'rails_helper'

RSpec.describe Score do
  describe 'with an event' do
    before { fixtures.event('visited site') }
    it_behaves_like :asynchronously_updatable_resources
  end

  describe 'associations' do
    it { should belong_to :product }
    it { should have_many :connections }
    it { should have_many :segments }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :product }

    it 'limits lookback values' do
      expect(subject)
        .to validate_inclusion_of(:lookback)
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
end
