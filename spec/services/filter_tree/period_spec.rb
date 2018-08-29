require 'rails_helper'

RSpec.xdescribe FilterTree::Period do
  describe '.from_type' do
    let(:attrs) { { type: type, date: value, timezone: 'UTC' } }
    subject { FilterTree::Period.from_type(attrs) }

    context 'when rolling' do
      let(:value) { '-P2D' }

      context 'when type is "on"' do
        let(:type) { 'on' }

        it 'returns the appropriate instance' do
          expect(subject).to be_a FilterTree::Period::On
        end
      end

      context 'when type is "before"' do
        let(:type) { 'before' }

        it 'returns the appropriate instance' do
          expect(subject).to be_a FilterTree::Period::Before
        end
      end

      context 'when type is "after"' do
        let(:type) { 'after' }

        it 'returns the appropriate instance' do
          expect(subject).to be_a FilterTree::Period::After
        end
      end

      context 'when type is "between"' do
        let(:type) { 'between' }

        it 'returns the appropriate instance' do
          expect(subject).to be_a FilterTree::Period::Between
        end
      end

      context 'when type is "preset"' do
        let(:attrs) { { type: 'preset', preset: 'last_200_days', timezone: 'UTC' } }

        it 'returns the appropriate instance' do
          expect(subject).to be_a FilterTree::Period::Preset
        end
      end
    end

    context 'when static' do
      let(:value) { '2017-01-15' }

      context 'when type is "on"' do
        let(:type) { 'on' }

        it 'returns the appropriate instance' do
          expect(subject).to be_a FilterTree::Period::On
        end
      end

      context 'when type is "before"' do
        let(:type) { 'before' }

        it 'returns the appropriate instance' do
          expect(subject).to be_a FilterTree::Period::Before
        end
      end

      context 'when type is "after"' do
        let(:type) { 'after' }

        it 'returns the appropriate instance' do
          expect(subject).to be_a FilterTree::Period::After
        end
      end

      context 'when type is "between"' do
        let(:type) { 'between' }

        it 'returns the appropriate instance' do
          expect(subject).to be_a FilterTree::Period::Between
        end
      end
    end

    context 'when type is omitted' do
      let(:attrs) { { timezone: 'UTC' } }

      it 'falls back on the base class' do
        expect(subject).to be_a FilterTree::Period::Base
      end

      it 'is invalid' do
        subject.valid?

        expect(subject.errors.full_messages).to eq(
          ['Type must be one of "before", "after", "between", "on", "preset"']
        )
      end
    end
  end
end
