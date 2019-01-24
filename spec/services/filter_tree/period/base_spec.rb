require 'rails_helper'

RSpec.describe FilterTree::Period::Base do
  describe 'validations' do
    let(:attrs) { {} }

    subject { FilterTree::Period::Base.new(attrs) }

    before { subject.valid? }

    context 'without a type' do
      let(:attrs) { { date: '2017-01-15' } }

      it 'is invalid' do
        expect(subject.errors.full_messages).to eq(
          ['Type must be one of "before", "after", "between", "on", "preset"']
        )
      end
    end

    context 'without a date' do
      context 'when type requires a date' do
        let(:attrs) { { type: 'on' } }

        it 'is invalid' do
          expect(subject.errors.full_messages).to eq(["Date can't be blank"])
        end
      end

      context 'when duration is a future duration' do
        let(:attrs) { { type: 'on', date: 'P2D' } }

        it 'is invalid' do
          expect(subject.errors.full_messages).to eq(
            [
              'Duration must be in the past (e.g. "-P2D")'
            ]
          )
        end
      end

      context 'when type does not require a date' do
        let(:attrs) { { type: 'preset', preset: 'ever' } }

        it 'does not raise date errors' do
          expect(subject.errors.full_messages).to eq([])
        end
      end
    end

    context 'without a preset' do
      context 'when type does not require presets' do
        let(:attrs) { { type: 'on', date: '2017-01-15' } }

        it 'does not raise preset errors' do
          expect(subject.errors.full_messages).to eq([])
        end
      end

      context 'when type requires a preset' do
        let(:attrs) { { type: 'preset' } }

        it 'is invalid' do
          expect(subject.errors.full_messages).to eq(
            ['Preset must be one of "today", "yesterday", "this_month_to_date", "ever", "score_lookback", /\Alast_(\d+)_days\z/i']
          )
        end
      end
    end
  end
end
