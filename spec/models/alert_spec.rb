require 'rails_helper'

RSpec.describe Alert do
  let(:product) { create(:product) }
  let(:score) { create(:score, product: product) }
  let(:segment) { create(:segment, product: product, score: score) }
  let(:activation) { create(:activation, score: score) }
  let(:connection_authorization) { create(:connection_authorization, product: product, integration: 'slack')}

  describe 'associations' do
    it { expect(subject).to belong_to :product }
    it { expect(subject).to belong_to(:score).optional }
    it { expect(subject).to belong_to(:segment).optional }
    it { expect(subject).to belong_to(:connection_authorization).optional }
    it { expect(subject).to belong_to(:activation).optional }
  end

  describe 'validations' do
    before { fixtures.event('visited site') }

    let(:custom_filter) do
      {
        type: 'and',
        operands: [
          {type: 'event', event: 'visited site'}
        ]
      }
    end

    it { expect(subject).to validate_presence_of(:name) }

    it { expect(subject).to validate_inclusion_of(:type).in_array(%w[segment custom score activation_rate new_user new_account]).with_message('must be one of "segment", "custom", "score", "activation_rate", "new_user", "new_account"') }
    it { expect(subject).to validate_inclusion_of(:channel).in_array(%w[slack]).with_message('must be one of "slack"') }
    it { expect(subject).to validate_inclusion_of(:frequency).in_array(%w[realtime daily]).with_message('must be one of "realtime", "daily"') }
    it { expect(subject).to validate_inclusion_of(:scope).in_array(%w[user account]).with_message('must be one of "user", "account"') }

    it { expect(subject).to validate_inclusion_of(:new_user_action).in_array(%w[signed_up joined_account]).with_message('must be one of "signed_up", "joined_account"') }

    context 'when type is custom' do
      subject { Alert.create(params) }

      let(:valid_params) do
        {
          product: product,
          score: score,
          connection_authorization: connection_authorization,
          name: 'Custom alert',
          type: 'custom',
          channel: 'slack',
          slack_channel_id: '12345',
          frequency: 'realtime',
          scope: scope,
          custom_filter: custom_filter,
          display_traits: display_traits
        }
      end

      let(:scope) { 'user' }

      let(:display_traits) { nil }

      context 'when the filter is valid' do
        let(:params) { valid_params }

        it 'is valid' do
          expect(subject).to be_valid
        end
      end

      context 'when a filter is not present' do
        let(:params) { valid_params.merge(custom_filter: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Custom filter can't be blank"]
        end
      end

      context 'when a filter is present' do
        context 'when the filter is not a valid filter tree' do
          let(:params) { valid_params.merge(custom_filter: {type: 'hmm'}) }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages.first).to start_with "Custom filter is invalid: Type must be one of "
          end
        end

        context 'when the root of the filter tree is not a logical operator' do
          let(:params) { valid_params.merge(custom_filter: custom_filter[:operands].first) }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages.first).to eq 'Custom filter is invalid: root node must be a logical operator (and/or)'
          end
        end

        context 'when the filter is invalid JSON' do
          let(:params) { valid_params.merge(custom_filter: '{{') }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages).to eq ['Custom filter is not a JSON object']
          end
        end
      end

      context 'when the connection authorization is missing' do
        let(:params) { valid_params.merge(connection_authorization: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Connection authorization is not a valid Slack authorization']
        end
      end

      context 'when the connection authorization points to a non-existent row' do
        let(:params) { valid_params.merge(connection_authorization: nil, connection_authorization_id: 99999) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Connection authorization is not a valid Slack authorization']
        end
      end

      context 'when the connection authorization has incorrect type' do
        let(:intercom_auth) { create(:connection_authorization, product: product, integration: 'intercom')}

        let(:params) { valid_params.merge(connection_authorization: intercom_auth) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Connection authorization is not a valid Slack authorization']
        end
      end

      context 'when the score is missing' do
        let(:params) { valid_params.merge(score: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end

      context 'when the score does not exist' do
        let(:params) { valid_params.merge(score_id: 9999) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end

      context 'when setting display traits' do
        let(:params) { valid_params }

        context 'when passing an empty array' do
          let(:display_traits) { [] }

          it 'is valid' do
            expect(subject).to be_valid
          end
        end

        context 'when passing something other than an array' do
          let(:display_traits) { 'foo' }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages).to include 'Display traits must be an array'
          end
        end

        context 'when passing an array with an invalid trait' do
          let(:display_traits) { %w(score foo) }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages).to include 'Display traits contain invalid or unsupported trait: foo'
          end
        end

        context 'when it is a user scoped alert' do
          let(:scope) { 'user' }

          context 'when passing valid display traits' do
            let(:display_traits) { %w(score activation_rate group_name user_trait_3 user_trait_10) }

            it 'is valid' do
              expect(subject).to be_valid
            end
          end

          context 'when passing group-scoped traits' do
            let(:display_traits) { %w(score activation_rate total_users group_trait_10) }

            it 'is invalid' do
              expect(subject).to be_invalid
              expect(subject.errors.full_messages).to include 'Display traits contain invalid or unsupported trait: total_users'
              expect(subject.errors.full_messages).to include 'Display traits contain invalid or unsupported trait: group_trait_10'
            end
          end
        end

        context 'when it is an account scoped alert' do
          let(:scope) { 'account' }

          context 'when passing valid display traits' do
            let(:display_traits) { %w(score activation_rate total_users group_trait_10) }

            it 'is valid' do
              expect(subject).to be_valid
            end
          end

          context 'when passing group-scoped traits' do
            let(:display_traits) { %w(score activation_rate group_name user_trait_10) }

            it 'is invalid' do
              expect(subject).to be_invalid
              expect(subject.errors.full_messages).to include 'Display traits contain invalid or unsupported trait: group_name'
              expect(subject.errors.full_messages).to include 'Display traits contain invalid or unsupported trait: user_trait_10'
            end
          end
        end
      end
    end

    context 'when type is segment' do
      subject { Alert.create(params) }

      let(:valid_params) do
        {
          product: product,
          score: score,
          segment: segment,
          connection_authorization: connection_authorization,
          name: 'Segment alert',
          type: 'segment',
          channel: 'slack',
          slack_channel_id: '12345',
          frequency: 'realtime',
          scope: 'user'
        }
      end

      context 'when the filter is valid' do
        let(:params) { valid_params }

        it 'is valid' do
          expect(subject).to be_valid
        end
      end

      context 'when a segment is missing' do
        let(:params) { valid_params.merge(segment: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Segment can't be blank"
        end
      end

      context 'when a segment does not exist' do
        let(:params) { valid_params.merge(segment: nil, segment_id: 9999) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Segment can't be blank"
        end
      end

      context 'when scope does not match the segment' do
        let(:params) { valid_params.merge(scope: 'account') }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Scope does not match segment scope"]
        end
      end

      context 'when the segment is not part of the product' do
        let(:params) { valid_params.merge(product: create(:product)) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Score is invalid", "Segment is invalid", "Connection authorization is invalid"]
        end
      end

      context 'when the score is missing' do
        let(:params) { valid_params.merge(score: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end

      context 'when the score does not exist' do
        let(:params) { valid_params.merge(score_id: 9999) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end
    end

    context 'when type is activation' do
      subject { Alert.create(params) }

      let(:activation_filter) do
        {type: 'activation_rate', comparisonMode: 'greater_than_or_equal_to', comparisonString: '100'}
      end

      let(:valid_params) do
        {
          product: product,
          score: score,
          activation: activation,
          connection_authorization: connection_authorization,
          name: 'Activation rate alert',
          type: 'activation_rate',
          channel: 'slack',
          slack_channel_id: '12345',
          frequency: 'realtime',
          scope: 'user',
          activation_filter: activation_filter
        }
      end

      context 'when the alert is valid' do
        let(:params) { valid_params }

        it 'is valid' do
          expect(subject).to be_valid
        end
      end

      context 'when the activation is missing' do
        let(:params) { valid_params.merge(activation: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Activation can't be blank"
        end
      end

      context 'when the activation does not exist' do
        let(:params) { valid_params.merge(activation: nil, activation_id: 9999) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Activation can't be blank"
        end
      end

      context 'when scope does not match the activation' do
        let(:params) { valid_params.merge(scope: 'account') }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Scope does not match activation scope"]
        end
      end

      context 'when the activation filter is missing' do
        let(:params) { valid_params.merge(activation_filter: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Activation filter can't be blank"]
        end
      end

      context 'when the activation filter is not the correct type' do
        let(:params) { valid_params.merge(activation_filter: {type: 'event', event: 'visited site'}) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Activation filter is invalid: type must be "activation_rate"']
        end
      end

      context 'when the activation is not part of the product' do
        let(:params) { valid_params.merge(product: create(:product)) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Score is invalid", "Activation is invalid", "Connection authorization is invalid"]
        end
      end

      context 'when the score is missing' do
        let(:params) { valid_params.merge(score: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end

      context 'when the score does not exist' do
        let(:params) { valid_params.merge(score_id: 9999) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end
    end

    context 'when type is score' do
      subject { Alert.create(params) }

      let(:score_filter) do
        {type: filter_type, score_id: score.id, comparisonMode: comparison_mode, comparisonString: '10'}
      end

      let(:comparison_mode) { 'greater_than' }

      let(:filter_type) { 'score' }

      let(:valid_params) do
        {
          product: product,
          score: score,
          connection_authorization: connection_authorization,
          name: 'Score alert',
          type: 'score',
          channel: 'slack',
          slack_channel_id: '12345',
          frequency: 'realtime',
          scope: 'user',
          score_filter: score_filter
        }
      end

      context 'when the alert is valid' do
        let(:params) { valid_params }

        context 'when the filter type is score' do
          let(:filter_type) { 'score' }

          it 'is valid' do
            expect(subject).to be_valid
          end
        end

        context 'when the filter type is score_trend' do
          let(:filter_type) { 'score_trend' }
          let(:comparison_mode) { 'greater_than_or_equal_to' }

          it 'is valid' do
            expect(subject).to be_valid
          end
        end
      end

      context 'when the score is missing' do
        let(:params) { valid_params.merge(score: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end

      context 'when the score does not exist' do
        let(:params) { valid_params.merge(score_id: 9999) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end

      context 'when the score filter is missing' do
        let(:params) { valid_params.merge(score_filter: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Score filter can't be blank"]
        end
      end

      context 'when the score filter is an incorrect type' do
        let(:params) { valid_params.merge(score_filter: {type: 'event', event: 'visited site'}) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Score filter is invalid: type must be "score" or "score_trend"']
        end
      end

      context 'when the score is not part of the product' do
        let(:params) { valid_params.merge(score: create(:score)) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score is invalid"
        end
      end
    end

    context 'when type is new_user' do
      subject { Alert.create(params) }

      let(:valid_params) do
        {
          product: product,
          connection_authorization: connection_authorization,
          name: 'New user alert',
          type: 'new_user',
          new_user_action: 'signed_up',
          channel: 'slack',
          slack_channel_id: '12345',
          frequency: 'realtime',
          scope: 'user'
        }
      end

      context 'when the alert is valid' do
        let(:params) { valid_params }

        it 'is valid' do
          expect(subject).to be_valid
        end
      end

      context 'when the scope is invalid' do
        let(:params) { valid_params.merge(scope: 'account') }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Scope must be "user" for the new_user alert type']
        end
      end

      context 'when new_user_action is missing' do
        let(:params) { valid_params.merge(new_user_action: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["New user action can't be blank"]
        end
      end
    end

    context 'when type is new_account' do
      subject { Alert.create(params) }

      let(:valid_params) do
        {
          product: product,
          connection_authorization: connection_authorization,
          name: 'New account alert',
          type: 'new_account',
          channel: 'slack',
          slack_channel_id: '12345',
          frequency: 'realtime',
          scope: 'account'
        }
      end

      context 'when the alert is valid' do
        let(:params) { valid_params }

        it 'is valid' do
          expect(subject).to be_valid
        end
      end

      context 'when the scope is invalid' do
        let(:params) { valid_params.merge(scope: 'user') }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ['Scope must be "account" for the new_account alert type']
        end
      end
    end
  end
end
