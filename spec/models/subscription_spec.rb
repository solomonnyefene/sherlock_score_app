# == Schema Information
#
# Table name: subscriptions
#
#  id                          :bigint           not null, primary key
#  account_id                  :bigint           not null
#  status                      :string(255)      not null
#  trial_end                   :datetime
#  last_four                   :string(255)
#  stripe_card_id              :string(255)
#  stripe_customer_id          :string(255)
#  stripe_subscription_id      :string(255)
#  stripe_subscription_item_id :string(255)
#  stripe_plan_id              :string(255)
#  pricing_plan_id             :bigint
#  cancelled_on                :datetime
#
require "rails_helper"

RSpec.describe Subscription do
  describe "associations" do
    it { expect(subject).to belong_to :account }
  end

  describe "validations" do
    it { expect(subject).to validate_presence_of :account_id }
    it do
      expect(subject).to validate_inclusion_of(:status).in_array(
        %w[trialing active past_due canceled unpaid]
      )
    end
  end

  describe "scopes" do
    let!(:inactive_subscription) { create(:subscription, status: :unpaid) }
    let!(:active_subscription) { create(:subscription, status: :active) }

    describe ".active" do
      context "when subscription is active" do
        it "returns the subscription" do
          expect(Subscription.active).to include active_subscription
        end
      end

      context "when subscription is inactive" do
        it "omits the subscription" do
          expect(Subscription.active).to_not include inactive_subscription
        end
      end
    end
  end

  describe "#on_trial?" do
    subject { build(:subscription, status: status) }

    context "when status is trialing" do
      let(:status) { "trialing" }

      it "is true" do
        expect(subject.on_trial?).to eq true
      end
    end

    context "when status is active" do
      let(:status) { "active" }

      it "is false" do
        expect(subject.on_trial?).to eq false
      end
    end

    context "when status is past due" do
      let(:status) { "past_due" }

      it "is false" do
        expect(subject.on_trial?).to eq false
      end
    end

    context "when status is canceled" do
      let(:status) { "canceled" }

      it "is false" do
        expect(subject.on_trial?).to eq false
      end
    end

    context "when status is unpaid" do
      let(:status) { "unpaid" }

      it "is false" do
        expect(subject.on_trial?).to eq false
      end
    end
  end

  describe "#trial_ended?" do
    let(:expiry) { 4.days.from_now.beginning_of_day }
    subject { build(:subscription, trial_end: expiry) }

    context "when current time is after the trial end date" do
      let(:expiry) { 3.days.ago }

      it "is true" do
        expect(subject.trial_ended?).to eq true
      end
    end

    context "when current time is before the trial end date" do
      let(:expiry) { 3.days.from_now }

      it "is false" do
        expect(subject.trial_ended?).to eq false
      end
    end
  end

  describe "#paywalled?" do
    subject { build(:subscription, status: status, trial_end: expiry) }

    context "on trial and trial has expired" do
      let(:status) { "trialing" }
      let(:expiry) { 3.days.ago }

      it "is true" do
        expect(subject.trial_ended?).to eq true
      end
    end

    context "when not on trial" do
      let(:status) { "active" }
      let(:expiry) { 3.days.from_now }

      it "is false" do
        expect(subject.trial_ended?).to eq false
      end
    end

    context "when trial has not expired" do
      let(:status) { "trialing" }
      let(:expiry) { 3.days.from_now }

      it "is false" do
        expect(subject.trial_ended?).to eq false
      end
    end
  end

  describe "#cancelled?" do
    subject { build(:subscription, status: status) }

    context "when status is active" do
      let(:status) { "active" }

      it "is false" do
        expect(subject.cancelled?).to eq false
      end
    end

    context "when status is trialing" do
      let(:status) { "trialing" }

      it "is false" do
        expect(subject.cancelled?).to eq false
      end
    end

    context "when status is unpaid" do
      let(:status) { "unpaid" }

      it "is false" do
        expect(subject.cancelled?).to eq false
      end
    end

    context "when status is canceled" do
      let(:status) { "canceled" }

      it "is true" do
        expect(subject.cancelled?).to eq true
      end
    end
  end

  describe "#in_good_standing?" do
    let(:status) { "trialing" }
    let(:expiry) { 30.days.from_now }

    subject { build(:subscription, status: status, trial_end: expiry) }

    context "when cancelled" do
      let(:status) { "canceled" }

      it "is false" do
        expect(subject.in_good_standing?).to eq false
      end
    end

    context "when paywalled" do
      let(:status) { "trialing" }
      let(:expiry) { 30.days.ago }

      it "is false" do
        expect(subject.in_good_standing?).to eq false
      end
    end

    context "otherwise" do
      it "is true" do
        expect(subject.in_good_standing?).to eq true
      end
    end
  end
end
