# == Schema Information
#
# Table name: alerts
#
#  id                          :bigint           not null, primary key
#  product_id                  :bigint           not null
#  score_id                    :bigint
#  segment_id                  :bigint
#  connection_authorization_id :bigint
#  activation_id               :bigint
#  name                        :string(255)      not null
#  live                        :boolean          default(FALSE), not null
#  filter_type                 :string           not null
#  channel                     :string           not null
#  frequency                   :string           not null
#  scope                       :string           not null
#  activation_filter           :json
#  score_filter                :json
#  custom_filter               :json
#  new_user_action             :string
#  slack_channel_id            :string(255)
#  display_traits              :json
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#  refreshed_at                :datetime
#  delivered_at                :datetime
#  intercom_tag_ids            :string(255)
#
require "rails_helper"

RSpec.describe Alert do
  let(:product) { create(:product) }
  let(:score) { create(:score, product: product) }
  let(:segment) { create(:segment, product: product, score: score) }
  let(:activation) { create(:activation, score: score) }
  let(:connection_authorization) { create(:connection_authorization, product: product, integration: "slack") }

  describe "associations" do
    it { should belong_to :product }
    it { should belong_to(:score).optional }
    it { should belong_to(:segment).optional }
    it { should belong_to(:connection_authorization).optional }
    it { should belong_to(:activation).optional }
  end

  describe "validations" do
    before { fixtures.event("visited site") }

    let(:custom_filter) do
      {
        type: "and",
        operands: [
          { type: "event", event: "visited site" }
        ]
      }
    end

    it { should validate_presence_of :name }
    it "validates the type names" do
      types = %w[
        activation_rate
        custom
        new_account
        new_user
        score
        segment
      ]
      should validate_inclusion_of(:filter_type)
        .in_array(types)
        .with_message("must be one of: #{types.join(', ')}")
    end

    it "validates the frequency" do
      frequencies = %w[daily realtime]
      should validate_inclusion_of(:frequency)
        .in_array(frequencies)
        .with_message("must be one of: #{frequencies.join(', ')}")
    end

    it "validates the scope" do
      scopes = %w[account user]
      should validate_inclusion_of(:scope)
        .in_array(scopes)
        .with_message("must be one of: #{scopes.join(', ')}")
    end

    it "validates new_user_action" do
      actions = %w[joined_account signed_up]
      should validate_inclusion_of(:new_user_action)
        .in_array(actions)
        .with_message("must be one of: #{actions.join(', ')}")
    end

    context "when filter_type is custom" do
      subject { Alert.create(params) }

      let(:display_traits) { nil }
      let(:params) { valid_params }
      let(:scope) { "user" }
      let(:valid_params) do
        {
          channel: "slack",
          connection_authorization: connection_authorization,
          custom_filter: custom_filter,
          display_traits: display_traits,
          filter_type: "custom",
          frequency: "realtime",
          live: true,
          name: "Custom alert",
          product: product,
          scope: scope,
          score: score,
          slack_channel_id: "12345"
        }
      end

      it { should be_valid }

      context "when a filter is not present" do
        let(:params) { valid_params.merge(custom_filter: nil) }

        it { should validate_presence_of :custom_filter }
        it { should be_invalid }

        it "adds an error" do
          expect(subject.errors.full_messages).to eq ["Custom filter can't be blank"]
        end
      end

      context "when a filter is present" do
        context "when the filter is not a valid filter tree" do
          let(:params) { valid_params.merge(custom_filter: { type: "hmm" }) }

          it { should be_invalid }

          it "adds an error" do
            expect(subject.errors.full_messages.first)
              .to start_with "Custom filter is invalid: Type must be one of "
          end
        end

        context "when the root of the filter tree is not a logical operator" do
          let(:params) { valid_params.merge(custom_filter: custom_filter[:operands].first) }

          it { should be_invalid }

          it "adds an error" do
            expect(subject.errors.full_messages.first)
              .to eq "Custom filter is invalid: root node must be a logical operator (and/or)"
          end
        end

        context "when the filter is invalid JSON" do
          let(:params) { valid_params.merge(custom_filter: "{{") }

          it { should be_invalid }

          it "adds an error" do
            expect(subject.errors.full_messages).to eq ["Custom filter is not a JSON object"]
          end
        end
      end

      context "when the score is missing" do
        let(:params) { valid_params.merge(score: nil) }

        it { should be_invalid }

        it "adds an error" do
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end

      context "when the score does not exist" do
        let(:params) { valid_params.merge(score_id: 9999) }

        it { should be_invalid }

        it "adds an error" do
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end

      context "when setting display traits" do
        let(:params) { valid_params }

        context "when passing an empty array" do
          let(:display_traits) { [] }

          it { should be_valid }
        end

        context "when passing something other than an array" do
          let(:display_traits) { "foo" }

          it { should be_invalid }

          it "adds an error" do
            expect(subject.errors.full_messages).to include "Display traits must be an array"
          end
        end

        context "when passing an array with an invalid trait" do
          let(:display_traits) { %w[score foo] }

          it { should be_invalid }

          it "adds an error" do
            expect(subject.errors.full_messages)
              .to include "Display traits contain invalid or unsupported trait: foo"
          end
        end

        context "when it is a user scoped alert" do
          let(:scope) { "user" }

          context "when passing valid display traits" do
            let(:display_traits) { %w[score activation_rate group_name user_trait_3 user_trait_10] }

            it { should be_valid }
          end

          context "when passing group-scoped traits" do
            let(:display_traits) { %w[score activation_rate total_users group_trait_10] }

            it { should be_invalid }

            it "adds an error for total_users" do
              expect(subject.errors.full_messages)
                .to include "Display traits contain invalid or unsupported trait: total_users"
            end

            it "adds an error for a custom group trait" do
              expect(subject.errors.full_messages)
                .to include "Display traits contain invalid or unsupported trait: group_trait_10"
            end
          end
        end

        context "when it is an account scoped alert" do
          let(:scope) { "account" }

          context "when passing valid display traits" do
            let(:display_traits) { %w[score activation_rate total_users group_trait_10] }

            it { should be_valid }
          end

          context "when passing group-scoped traits" do
            let(:display_traits) { %w[score activation_rate group_name user_trait_10] }

            it { should be_invalid }

            it "adds an error for group_name" do
              expect(subject.errors.full_messages)
                .to include "Display traits contain invalid or unsupported trait: group_name"
            end

            it "adds an error for a custom user trait" do
              expect(subject.errors.full_messages)
                .to include "Display traits contain invalid or unsupported trait: user_trait_10"
            end
          end
        end
      end
    end

    context "when filter_type is segment" do
      subject { Alert.create(params) }

      let(:params) { valid_params }
      let(:valid_params) do
        {
          channel: "slack",
          connection_authorization: connection_authorization,
          filter_type: "segment",
          frequency: "realtime",
          live: true,
          name: "Segment alert",
          product: product,
          scope: "user",
          score: score,
          segment: segment,
          slack_channel_id: "12345"
        }
      end

      it { should be_valid }
      it { should validate_presence_of :segment }

      context "when a segment does not exist" do
        let(:params) { valid_params.merge(segment: nil, segment_id: 9999) }

        it { should validate_presence_of :segment }
      end

      context "when scope does not match the segment" do
        let(:params) { valid_params.merge(scope: "account") }

        it { should be_invalid }

        it "adds an error" do
          expect(subject.errors.full_messages).to eq ["Scope does not match segment scope"]
        end
      end

      context "when the segment is not part of the product" do
        let(:params) { valid_params.merge(product: create(:product)) }

        it { should be_invalid }

        it "adds error messages" do
          expect(subject.errors.full_messages).to include("Segment is invalid")
        end
      end

      context "when the score is missing" do
        let(:params) { valid_params.merge(score: nil) }

        it { should validate_presence_of(:score) }
      end

      context "when the score does not exist" do
        let(:params) { valid_params.merge(score_id: 9999) }

        it { should validate_presence_of(:score) }
      end
    end

    context "when filter_type is activation" do
      subject { Alert.create(params) }

      let(:activation_filter) do
        {
          comparisonMode: "greater_than_or_equal_to",
          comparisonString: "100",
          type: "activation_rate"
        }
      end
      let(:params) { valid_params }
      let(:valid_params) do
        {
          activation: activation,
          activation_filter: activation_filter,
          channel: "slack",
          connection_authorization: connection_authorization,
          filter_type: "activation_rate",
          frequency: "realtime",
          live: true,
          name: "Activation rate alert",
          product: product,
          scope: "user",
          score: score,
          slack_channel_id: "12345"
        }
      end

      it { should be_valid }
      it { should validate_presence_of :activation }
      it { should validate_presence_of :activation_filter }
      it { should validate_presence_of :score }

      context "when the activation does not exist" do
        let(:params) { valid_params.merge(activation: nil, activation_id: 9999) }

        it { should validate_presence_of :activation }
      end

      context "when scope does not match the activation" do
        let(:params) { valid_params.merge(scope: "account") }

        it { should be_invalid }

        it "adds an error" do
          expect(subject.errors.full_messages).to eq ["Scope does not match activation scope"]
        end
      end

      context "when the activation filter is not the correct type" do
        let(:params) { valid_params.merge(activation_filter: { type: "event", event: "visited site" }) }

        it { should be_invalid }

        it "adds an error" do
          expect(subject.errors.full_messages)
            .to eq ['Activation filter is invalid: type must be "activation_rate"']
        end
      end

      context "when the activation is not part of the product" do
        let(:params) { valid_params.merge(product: create(:product)) }

        it { should be_invalid }

        it "adds an error" do
          expect(subject.errors.full_messages)
            .to include("Activation is invalid")
        end
      end
    end

    context "when filter_type is score" do
      subject { Alert.create(params) }

      let(:comparison_mode) { "greater_than" }
      let(:filter_type) { "score" }
      let(:params) { valid_params }
      let(:score_filter) do
        {
          comparisonMode: comparison_mode,
          comparisonString: "10",
          type: filter_type,
          score_id: score.id
        }
      end
      let(:valid_params) do
        {
          channel: "slack",
          connection_authorization: connection_authorization,
          filter_type: "score",
          frequency: "realtime",
          live: true,
          name: "Score alert",
          product: product,
          scope: "user",
          score: score,
          score_filter: score_filter,
          slack_channel_id: "12345"
        }
      end

      it { should validate_presence_of :score }
      it { should validate_presence_of :score_filter }

      context "when the filter type is score" do
        let(:filter_type) { "score" }

        it { should be_valid }
      end

      context "when the filter type is score_trend" do
        let(:filter_type) { "score_trend" }
        let(:comparison_mode) { "greater_than_or_equal_to" }

        it { should be_valid }
      end

      context "when the score filter is an incorrect type" do
        let(:params) { valid_params.merge(score_filter: { type: "event", event: "visited site" }) }

        it { should be_invalid }

        it "adds an error" do
          expect(subject.errors.full_messages)
            .to include 'Score filter is invalid: type must be "score" or "score_trend"'
        end
      end

      context "when the score is not part of the product" do
        let(:params) { valid_params.merge(score: build(:score)) }

        it { should be_invalid }

        it "adds an error" do
          expect(subject.errors.full_messages).to include "Score is invalid"
        end
      end
    end
  end

  context "when filter_type is new_user" do
    subject { Alert.create(params) }

    let(:params) { valid_params }
    let(:valid_params) do
      {
        channel: "slack",
        connection_authorization: connection_authorization,
        filter_type: "new_user",
        frequency: "realtime",
        name: "New user alert",
        new_user_action: "signed_up",
        product: product,
        scope: "user",
        slack_channel_id: "12345"
      }
    end

    it { should be_valid }
    it { should validate_presence_of :new_user_action }

    context "when the scope is invalid" do
      let(:params) { valid_params.merge(scope: "account") }

      it { should be_invalid }

      it "adds an error" do
        expect(subject.errors.full_messages)
          .to eq ['Scope must be "user" for the new_user alert filter_type']
      end
    end
  end

  context "when filter_type is new_account" do
    subject { Alert.create(params) }

    let(:params) { valid_params }
    let(:valid_params) do
      {
        channel: "slack",
        connection_authorization: connection_authorization,
        filter_type: "new_account",
        frequency: "realtime",
        name: "New account alert",
        product: product,
        scope: "account",
        slack_channel_id: "12345"
      }
    end

    it { should be_valid }

    context "when the scope is invalid" do
      let(:params) { valid_params.merge(scope: "user") }

      it { should be_invalid }

      it "adds an error" do
        expect(subject.errors.full_messages)
          .to eq ['Scope must be "account" for the new_account alert filter_type']
      end
    end
  end

  describe "when the Account Limit is reached" do
    let!(:target) { create :target, alert: existing, connection_authorization: connection_authorization }
    let(:account) do
      create(:account).tap do |a|
        a.build_account_limit(actions: 1)
      end
    end
    let(:existing) { create :alert, live: true, product: product, score: score, scope: "user", segment: segment }
    let(:product) { create :product, account: account, timezone: "UTC" }

    it "raises an error on create" do
      alert = build(:alert, live: true, product: product)
      build(:target, alert: alert)
      alert.valid?
      expect(alert.errors[:limit])
        .to eq(["has been reached. Please upgrade your plan"])
    end

    describe "with a paused alert" do
      it "doesn't raise an error on create" do
        alert = build(:alert, live: false, product: product)
        build(:target, alert: alert)
        alert.valid?
        expect(alert.errors[:limit]).to be_empty
      end
    end
  end
end
