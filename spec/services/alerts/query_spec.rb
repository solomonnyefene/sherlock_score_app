# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Alerts::Query do
  let(:query) { described_class.new(alert: alert, ids: subject_ids) }

  describe '#run' do
    subject { query.run }

    describe 'with a Segment alert' do
      let(:subject_ids) { [1] }
      let(:alert) do
        create :alert,
               channel: 'slack',
               connection_authorization: connection_authorization,
               frequency: 'realtime',
               product: product,
               scope: 'user',
               score: score,
               segment: segment
      end
      let(:connection_authorization) do
        create :connection_authorization, product: product, integration: 'slack'
      end
      let(:product) { create :product }
      let(:score) { create :score, product: product }
      let(:segment) { create :segment, product: product, score: score }

      describe 'when there are no users matching' do
        let(:subject_ids) { [] }

        it { expect(subject).to be_empty }
      end

      describe 'when a user matches the alert' do
        let!(:user) { fixtures.user('1', 1) }

        it 'sends 1 alert' do
          expect(subject).to eq [{
            email: nil,
            group_id: nil,
            group_name: nil,
            id: 1,
            name: nil,
            score: nil,
            score_change: nil,
            tracking_id: '1'
          }]
        end
      end
    end

    describe 'when a group matches the alert' do
      let!(:group) { fixtures.group('1', 1) }
      let(:subject_ids) { [1] }
      let(:alert) do
        create :alert,
               channel: 'slack',
               connection_authorization: connection_authorization,
               custom_filter: {
                 operands: [{ type: 'event', event: 'visited_site' }],
                 type: 'and'
               },
               frequency: 'realtime',
               product: product,
               scope: 'account',
               score: score,
               type: 'custom'
      end
      let(:connection_authorization) do
        create :connection_authorization, product: product, integration: 'slack'
      end
      let(:product) { create :product }
      let(:score) { create :score, product: product }

      it 'sends 1 alert' do
        expect(subject).to eq [{
          active_users: 0,
          id: 1,
          name: nil,
          score: 0.0,
          score_change: 0.0,
          total_users: 0,
          tracking_id: '1'
        }]
      end

      describe 'with adoption as a custom trait' do
        let(:alert) do
          create :alert,
                 channel: 'slack',
                 connection_authorization: connection_authorization,
                 custom_filter: {
                   operands: [{ type: 'event', event: 'visited_site' }],
                   type: 'and'
                 },
                 display_traits: %i[adoption_rate_recent],
                 frequency: 'realtime',
                 product: product,
                 scope: 'account',
                 score: score,
                 type: 'custom'
        end

        it 'sends 1 alert' do
          expect(subject).to eq [{
            adoption_rate_recent: 0.0,
            id: 1,
            name: nil,
            score: 0.0,
            score_change: 0.0,
            tracking_id: '1'
          }]
        end
      end
    end
  end
end
