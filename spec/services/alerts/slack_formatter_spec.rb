require 'rails_helper'

RSpec.describe Alerts::SlackFormatter do
  let(:product) { create(:product) }
  let(:score) { create(:score, product: product) }
  let(:connection_authorization) { create(:connection_authorization, product: product, integration: 'slack') }

  let(:segment) do
    create(
      :segment,
      product: product,
      score: score,
      scope: scope,
      name: 'Best segment',
      filter_definition: { type: 'and', operands: [{ type: 'event', event: 'visited_site' }] }
    )
  end

  let(:alert) do
    create(
      :alert,
      name: 'Best alert',
      product: product,
      score: score,
      type: 'segment',
      segment: segment,
      scope: scope,
      frequency: 'realtime',
      channel: 'slack',
      connection_authorization: connection_authorization,
      slack_channel_id: '12345'
    )
  end

  let(:scope) { 'user' }

  let(:app_root) { 'https://app.sherlockscore.com' }

  let(:formatter) { described_class.new(alert, app_root) }

  describe '#format_messages' do
    subject { formatter.format_messages(messages) }

    context 'when messages is empty' do
      let(:messages) { [] }

      it 'is empty' do
        expect(subject).to eq []
      end
    end

    context 'when the alert is type = segment' do
      context 'when the segment is user scoped' do
        let(:scope) { 'user' }

        let(:messages) do
          [
            {
              id: 23,
              name: 'Foo',
            },
            {
              id: 45,
              name: 'Bar',
            },
          ]
        end

        it 'formats the messages' do
          expect(subject).to eq [
            {
              text: "<https://app.sherlockscore.com/scores/#{score.id}/users/23|Foo> entered user segment *Best segment*"
            },
            {
              text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar> entered user segment *Best segment*"
            },
          ]
        end
      end

      context 'when the segment is account scoped' do
        let(:scope) { 'account' }

        let(:messages) do
          [
            {
              id: 23,
              name: 'Foo',
              tracking_id: '1',
            },
            {
              id: 45,
              name: '',
              email: 'foo@bar.com',
              tracking_id: '2',
            },
            {
              id: 67,
              name: '',
              email: '',
              tracking_id: '3',
            },
          ]
        end

        it 'formats the messages' do
          expect(subject).to eq [
            {
              text: "<https://app.sherlockscore.com/scores/#{score.id}/accounts/23|Foo> entered account segment *Best segment*"
            },
            {
              text: "<https://app.sherlockscore.com/scores/#{score.id}/accounts/45|foo@bar.com> entered account segment *Best segment*"
            },
            {
              text: "<https://app.sherlockscore.com/scores/#{score.id}/accounts/67|3> entered account segment *Best segment*"
            },
          ]
        end
      end
    end
  end
end
