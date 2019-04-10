require 'rails_helper'

RSpec.describe Alert do
  let(:product) { create(:product) }
  let(:score) { create(:score, product: product) }
  let(:segment) { create(:segment, product: product, score: score) }
  let(:activation) { create(:activation, score: score) }
  let(:connection_authorization) { create(:connection_authorization, product: product, integration: 'slack')}

  describe 'associations' do
    it { expect(subject).to belong_to :product }
    it { expect(subject).to belong_to :score }
    it { expect(subject).to belong_to(:segment).optional }
    it { expect(subject).to belong_to(:connection_authorization).optional }
    it { expect(subject).to belong_to(:activation).optional }
  end

  describe 'validations' do
    before { fixtures.event('visited site') }

    let(:valid_filter_definition) do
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
          scope: 'user',
          filter_definition: valid_filter_definition
        }
      end

      context 'when the filter is valid' do
        let(:params) { valid_params }

        it 'is valid' do
          expect(subject).to be_valid
        end
      end

      context 'when a filter is not present' do
        let(:params) { valid_params.merge(filter_definition: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Filter definition can't be blank"]
        end
      end

      context 'when a filter is present' do
        context 'when the filter is not a valid filter tree' do
          let(:params) { valid_params.merge(filter_definition: {type: 'hmm'}) }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages.first).to start_with "Filter definition is invalid: Type must be one of "
          end
        end

        context 'when the root of the filter tree is not a logical operator' do
          let(:params) { valid_params.merge(filter_definition: valid_filter_definition[:operands].first) }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages.first).to eq 'Filter definition is invalid: root node must be a logical operator'
          end
        end

        context 'when the filter is invalid JSON' do
          let(:params) { valid_params.merge(filter_definition: '{{') }

          it 'is invalid' do
            expect(subject).to be_invalid
            expect(subject.errors.full_messages).to eq ['Filter definition is not a JSON object']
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
    end

    context 'when type is activation' do
      subject { Alert.create(params) }

      let(:valid_filter_definition) do
        {
          type: 'and',
          operands: [
            {type: 'activation_rate'}
          ]
        }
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
          filter_definition: valid_filter_definition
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

      context 'when the filter definition is missing' do
        let(:params) { valid_params.merge(filter_definition: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Filter definition can't be blank"]
        end
      end

      context 'when the filter is not a logical operator' do
        let(:params) { valid_params.merge(filter_definition: {type: 'event', event: 'visited site'}) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Filter definition is invalid: root node must be a logical operator"]
        end
      end

      context 'when the filter is not a conjunction' do
        let(:params) { valid_params.merge(filter_definition: {type: 'or', operands: [{type: 'event', event: 'visited site'}]}) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Filter definition is invalid: root node must be a conjunction for the activation_rate alert type"]
        end
      end

      context 'when the filter does not have an activation_rate filter as the first operand' do
        let(:params) { valid_params.merge(filter_definition: {type: 'and', operands: [{type: 'event', event: 'visited site'}]}) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Filter definition is invalid: root node must have an activation rate filter as the first operand"]
        end
      end

      context 'when the activation is not part of the product' do
        let(:params) { valid_params.merge(product: create(:product)) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Score is invalid", "Activation is invalid", "Connection authorization is invalid"]
        end
      end
    end

    context 'when type is score' do
      subject { Alert.create(params) }

      let(:valid_filter_definition) do
        {
          type: 'and',
          operands: [
            {type: filter_type, score_id: score.id, comparisonMode: 'greater_than', comparisonString: '10'}
          ]
        }
      end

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
          filter_definition: valid_filter_definition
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

          it 'is valid' do
            expect(subject).to be_valid
          end
        end
      end

      context 'when the score is missing' do
        let(:params) { valid_params.merge(score: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score must exist"
        end
      end

      context 'when the score does not exist' do
        let(:params) { valid_params.merge(activation: nil, score_id: 9999) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to include "Score must exist"
        end
      end

      context 'when the filter definition is missing' do
        let(:params) { valid_params.merge(filter_definition: nil) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Filter definition can't be blank"]
        end
      end

      context 'when the filter is not a logical operator' do
        let(:params) { valid_params.merge(filter_definition: {type: 'event', event: 'visited site'}) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Filter definition is invalid: root node must be a logical operator"]
        end
      end

      context 'when the filter is not a conjunction' do
        let(:params) { valid_params.merge(filter_definition: {type: 'or', operands: [{type: 'event', event: 'visited site'}]}) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Filter definition is invalid: root node must be a conjunction for the score alert type"]
        end
      end

      context 'when the filter does not have an score/score_trend filter as the first operand' do
        let(:params) { valid_params.merge(filter_definition: {type: 'and', operands: [{type: 'event', event: 'visited site'}]}) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Filter definition is invalid: root node must have a score or score trend filter as the first operand"]
        end
      end

      context 'when the activation is not part of the product' do
        let(:params) { valid_params.merge(score: create(:score)) }

        it 'is invalid' do
          expect(subject).to be_invalid
          expect(subject.errors.full_messages).to eq ["Score is invalid"]
        end
      end
    end
  end
end
