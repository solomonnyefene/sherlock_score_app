require 'rails_helper'

RSpec.describe FilterTree::ScoreFilter do
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let(:score) { create(:score, product: product) }
  let(:type) { 'score' }
  let(:comparison_mode) { 'greater_than' }

  before { seed_event(id: 1, name: 'visited site') }

  it_behaves_like :filters

  describe 'validations' do
    let(:type) { 'score' }
    let(:score_id) { score.id }

    subject { described_class.new(type: type, scoreId: score_id, comparisonMode: comparison_mode, negate: false, profile_id: score_id, db: db, timezone: 'UTC') }

    context 'when type is score' do
      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when type is not score' do
      let(:type) { 'donuts' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end

    context 'when score_id is absent' do
      let(:score_id) { nil }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Score can't be blank"
      end
    end
  end

  describe '#to_h' do
    subject do
      described_class.new(
        db: db,
        timezone: 'UTC',
        type: 'score',
        negate: false,
        score_id: 1,
        comparison_mode: 'greater_than',
        comparison_string: '10',
        comparison_range_min: 1,
        comparison_range_max: 10,
        date_range: {
          type: 'preset',
          preset: 'ever'
        }
      )
    end

    it 'returns a hash with all the appropriate properties' do
      expect(subject.to_h.deep_symbolize_keys).to eq(
        type: 'score',
        negate: false,
        scoreId: 1,
        comparisonMode: 'greater_than',
        comparisonString: '10',
        comparisonRangeMin: 1,
        comparisonRangeMax: 10,
        dateRange: {
          type: 'preset',
          preset: 'ever'
        }
      )
    end
  end
end
