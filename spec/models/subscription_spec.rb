require 'rails_helper'

RSpec.describe Subscription do
  describe 'associations' do
    it { expect(subject).to belong_to :account }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :name }
    it { expect(subject).to validate_presence_of :account_id }
    it do
      expect(subject).to validate_inclusion_of(:status).in_array(
        %w[trialing active past_due canceled unpaid]
      )
    end
  end

  describe '#on_trial?' do
    subject { build(:subscription, status: status) }

    context 'when status is trialing' do
      let(:status) { 'trialing' }

      it 'is true' do
        expect(subject.on_trial?).to eq true
      end
    end

    context 'when status is active' do
      let(:status) { 'active' }

      it 'is false' do
        expect(subject.on_trial?).to eq false
      end
    end

    context 'when status is past due' do
      let(:status) { 'past_due' }

      it 'is false' do
        expect(subject.on_trial?).to eq false
      end
    end

    context 'when status is canceled' do
      let(:status) { 'canceled' }

      it 'is false' do
        expect(subject.on_trial?).to eq false
      end
    end

    context 'when status is unpaid' do
      let(:status) { 'unpaid' }

      it 'is false' do
        expect(subject.on_trial?).to eq false
      end
    end
  end

  describe '#trial_ended?' do
    let(:expiry) { 4.days.from_now.beginning_of_day }
    subject { build(:subscription, trial_end: expiry) }

    context 'when current time is after the trial end date' do
      let(:expiry) { 3.days.ago }

      it 'is true' do
        expect(subject.trial_ended?).to eq true
      end
    end

    context 'when current time is before the trial end date' do
      let(:expiry) { 3.days.from_now }

      it 'is false' do
        expect(subject.trial_ended?).to eq false
      end
    end
  end

  describe '#paywalled?' do
    subject { build(:subscription, status: status, trial_end: expiry) }

    context 'on trial and trial has expired' do
      let(:status) { 'trialing' }
      let(:expiry) { 3.days.ago }

      it 'is true' do
        expect(subject.trial_ended?).to eq true
      end
    end

    context 'when not on trial' do
      let(:status) { 'active' }
      let(:expiry) { 3.days.from_now }

      it 'is false' do
        expect(subject.trial_ended?).to eq false
      end
    end

    context 'when trial has not expired' do
      let(:status) { 'trialing' }
      let(:expiry) { 3.days.from_now }

      it 'is false' do
        expect(subject.trial_ended?).to eq false
      end
    end
  end
end
