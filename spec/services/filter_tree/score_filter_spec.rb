require 'rails_helper'

RSpec.describe FilterTree::ScoreFilter do
  let(:type) { 'score' }

  describe 'validations' do
    let(:type) { 'score' }
    let(:score_id) { 21 }

    before(:each) do
      seed_score(id: 21, name: 'foo')
    end

    subject { described_class.new(type: type, score_id: score_id, db: db, timezone: 'UTC') }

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

        expect(subject.errors.full_messages).to include "Score ID can't be blank"
      end
    end
  end
end
