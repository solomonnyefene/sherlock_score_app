require 'rails_helper'

RSpec.describe Activation do
  before { fixtures.event('visited site') }

  describe 'associations' do
    it { expect(subject).to belong_to :score }
  end

  describe 'validations' do
    it { expect(subject).to validate_inclusion_of(:scope).in_array %w[user account] }

    context 'when validating steps' do
      let(:score) { create(:score) }

      subject { Activation.create(params) }

      context 'when steps are missing' do
        let(:params) { {score: score, scope: 'user'} }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Steps must be a non-empty array of filters']
        end
      end

      context 'when steps is an invalid type' do
        let(:params) { {score: score, scope: 'user', steps: 'foo'} }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Steps must be a non-empty array of filters']
        end
      end

      context 'when steps is an empty array' do
        let(:params) { {score: score, scope: 'user', steps: []} }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Steps must be a non-empty array of filters']
        end
      end

      context 'when steps has an item with an invalid type' do
        let(:params) { {score: score, scope: 'user', steps: ['foo']} }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Steps must be a non-empty array of filters']
        end
      end

      context 'when steps has an item with an invalid filter' do
        let(:params) { {score: score, scope: 'user', steps: [{type: 'hmm'}]} }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Type must be one of "and", "or", "xor", "engagement_score", "score", "score_trend", "event", "property", "signed_up_at", "last_active", "group_trait", "count"']
        end
      end

      context 'when there are too many steps' do
        let(:params) { {score: score, scope: 'user', steps: [{type: 'event', event: 'visited site'}] * 9} }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Steps must be an array with at most 8 filters']
        end
      end

      context 'when a step is scoped incorrectly' do
        context 'when the top-level scope is "user"' do
          let(:params) { {score: score, scope: 'user', steps: [{type: 'event', event: 'visited site', scope: 'account'}]} }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages).to eq ['Steps must be user-scoped']
          end
        end

        context 'when the top-level scope is "account"' do
          let(:params) { {score: score, scope: 'account', steps: [{type: 'event', event: 'visited site', scope: 'user'}]} }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages).to eq ['Steps must be account-scoped']
          end
        end
      end

      context 'when steps is valid' do
        let(:params) { {score: score, scope: 'user', steps: [{type: 'event', event: 'visited site'}]} }

        it 'is invalid' do
          expect(subject).to be_valid
        end
      end
    end
  end
end
