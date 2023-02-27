# == Schema Information
#
# Table name: activations
#
#  id       :bigint           not null, primary key
#  score_id :bigint
#  scope    :string(255)      not null
#  steps    :json
#  intro    :json
#
require 'rails_helper'

RSpec.describe Activation do
  before { fixtures.event('visited site') }

  it { should belong_to :score }
  it { should validate_inclusion_of(:scope).in_array %w[user account] }

  describe 'when validating steps' do
    let(:score) { build_stubbed(:score) }

    subject { build(:activation, **params) }

    describe 'when steps are missing' do
      let(:params) { { score: score, scope: 'user', steps: nil } }

      it { should be_invalid }

      it 'displays the correct error message' do
        subject.valid?
        expect(subject.errors.full_messages)
          .to eq ['Activation steps must have at least 1 filter']
      end
    end

    describe 'when steps is an invalid type' do
      let(:params) { { score: score, scope: 'user', steps: 'foo' } }

      it { should be_invalid }

      it 'displays the correct error message' do
        subject.valid?
        expect(subject.errors.full_messages)
          .to eq ['Activation steps must have at least 1 filter']
      end
    end

    describe 'when steps is an empty array' do
      let(:params) { { score: score, scope: 'user', steps: [] } }

      it { should be_invalid }

      it 'displays the correct error message' do
        subject.valid?
        expect(subject.errors.full_messages)
          .to eq ['Activation steps must have at least 1 filter']
      end
    end

    describe 'when steps has an item with an invalid type' do
      let(:params) { { score: score, scope: 'user', steps: ['foo'] } }

      it { should be_invalid }

      it 'displays the correct error message' do
        subject.valid?
        expect(subject.errors.full_messages)
          .to eq ['Activation steps must have at least 1 filter']
      end
    end

    describe 'when steps has an item with an invalid filter' do
      let(:params) { { score: score, scope: 'user', steps: [{ type: 'hmm' }] } }

      it { should be_invalid }

      it 'displays the correct error message' do
        subject.valid?
        expect(subject.errors[:activation_steps].first)
          .to start_with('Type must be one of ')
      end
    end

    describe 'when there are too many steps' do
      let(:params) do
        {
          score: score,
          scope: 'user',
          steps: [{ type: 'event', event: 'visited site' }] * 9
        }
      end

      it { should be_invalid }

      it 'displays the correct error message' do
        subject.valid?
        expect(subject.errors.full_messages)
          .to eq ['Activation steps can have at most 8 filters']
      end
    end
  end
end
