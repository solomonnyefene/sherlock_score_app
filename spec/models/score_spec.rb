require 'rails_helper'

RSpec.describe Score do
  describe 'associations' do
    it { expect(subject).to belong_to :product }
  end

  describe 'validations' do
    before { seed_event(id: 1, name: 'visited site') }

    it { expect(subject).to validate_presence_of :product }
    it { expect(subject).to validate_presence_of :config }

    context 'config validations' do
      subject { build(:score) }

      context 'when config is invalid' do
        subject { build(:score, config: { lookback: 123 }) }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'has descriptive error messages' do
          subject.valid?

          expect(subject.errors.full_messages).to eq(
            [
              'Lookback in days must be one of 1, 7, 30',
              'Lookback must be greater than or equal to 86400000'
            ]
          )
        end
      end

      context 'when config is valid' do
        it 'is valid' do
          expect(subject.valid?).to eq true
        end
      end
    end
  end
end
