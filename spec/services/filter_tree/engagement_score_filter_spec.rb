require 'rails_helper'

RSpec.describe FilterTree::EngagementScoreFilter do
  before(:each) do
    seed_event(id: 1, name: 'My Event')
  end

  let(:filter) do
    {
      type: 'engagement_score',
      db: db,
      timezone: 'UTC',
      comparisonMode: 'equals',
      comparisonScore: 23,
      negate: false,
      score: {
        lookback: 604_800_000,
        eventWeights: [
          {
            weight: 2,
            filter: {
              type: 'event',
              negate: false,
              event: 1,
              frequencyValue: 1,
              frequencyOccurrence: 'at_least',
              comparisonMode: 'any_value',
              version: 2,
              options: {},
              dateRange: {
                type: 'preset',
                preset: 'yesterday'
              }
            }
          }
        ]
      }
    }
  end

  let(:options) { {} }

  subject { described_class.new(filter.merge(options)) }

  shared_examples_for :valid_subject do
    it 'is valid' do
      expect(subject.valid?).to be true
    end
  end

  shared_examples_for :invalid_subject do
    it 'is invalid' do
      expect(subject.valid?).to be false
    end

    it 'has a helpful error message' do
      subject.valid?
      expect(subject.errors.full_messages).to include(error)
    end
  end

  describe 'validations' do
    context 'when type is not "engagement_score"' do
      let(:options) { { type: 'property' } }
      let(:error) { 'Type is invalid' }

      it_behaves_like :invalid_subject
    end

    context 'when comparison mode is missing' do
      let(:options) { { comparisonMode: nil } }
      let(:error) { 'Comparison mode must be one of "equals", "greater_than", "less_than", "greater_than_or_equal_to", "less_than_or_equal_to", "in_range"' }

      it_behaves_like :invalid_subject
    end

    context 'when comparison mode is invalid' do
      let(:options) { { comparisonMode: 'foo' } }
      let(:error) { 'Comparison mode must be one of "equals", "greater_than", "less_than", "greater_than_or_equal_to", "less_than_or_equal_to", "in_range"' }

      it_behaves_like :invalid_subject
    end

    context 'when comparison mode is valid' do
      context 'when comparison mode is "in_range"' do
        let(:options) { { comparisonMode: 'in_range', comparisonRangeMin: min, comparisonRangeMax: max } }

        let(:min) { 10 }
        let(:max) { 15 }

        context 'when comparison range min is missing' do
          let(:min) { nil }
          let(:error) { 'Min is not a number' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison range min is not a number' do
          let(:min) { 'foo' }
          let(:error) { 'Min is not a number' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison range min is less than zero' do
          let(:min) { -23 }
          let(:error) { 'Min must be greater than or equal to 0' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison range max is missing' do
          let(:max) { nil }
          let(:error) { 'Max is not a number' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison range max is not a number' do
          let(:max) { 'foo' }
          let(:error) { 'Max is not a number' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison range max is less than zero' do
          let(:max) { -23 }
          let(:error) { 'Max must be greater than or equal to 0' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison range min is greater than max' do
          let(:min) { 11 }
          let(:max) { 10 }
          let(:error) { 'Min must be less than max' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison range min is equal to max' do
          let(:min) { 11 }
          let(:max) { 11 }
          let(:error) { 'Min must be less than max' }

          it_behaves_like :invalid_subject
        end

        context 'when min and max are valid' do
          it_behaves_like :valid_subject
        end
      end

      context 'when comparison mode is not "in_range"' do
        let(:options) { { comparisonMode: 'equals', comparisonScore: score } }

        context 'when comparison score is missing' do
          let(:score) { nil }
          let(:error) { 'Comparison score is not a number' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison score is not a number' do
          let(:score) { 'foo' }
          let(:error) { 'Comparison score is not a number' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison score is less than zero' do
          let(:score) { -23 }
          let(:error) { 'Comparison score must be greater than or equal to 0' }

          it_behaves_like :invalid_subject
        end

        context 'when comparison score is zero' do
          let(:score) { 0 }

          it_behaves_like :valid_subject
        end
      end
    end

    context 'when score config is missing' do
      let(:options) { { score: nil } }
      let(:error) { "Score can't be blank" }

      it_behaves_like :invalid_subject
    end

    context 'when score config is invalid' do
      let(:options) { { score: { lookback: 'foo' } } }
      let(:error) { 'Lookback is not a number' }

      it_behaves_like :invalid_subject
    end
  end

  describe '#to_h' do
    it 'returns a hash of attributes' do
      expect(subject.to_h).to eq({
        type: 'engagement_score',
        comparisonMode: 'equals',
        comparisonScore: 23,
        negate: false,
        score: {
          lookback: 604_800_000,
          eventWeights: [
            {
              weight: 2,
              filter: {
                type: 'event',
                negate: false,
                event: 1,
                frequencyValue: 1,
                frequencyOccurrence: 'at_least',
                comparisonMode: 'any_value',
                version: 2,
                options: {},
                dateRange: {
                  type: 'preset',
                  preset: 'yesterday'
                }
              }
            }
          ]
        }
      }.with_indifferent_access)
    end
  end
end
