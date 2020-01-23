# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Alerts::Query do
  let(:query) { described_class.new(alert: alert, ids: subject_ids) }

  describe '#run' do
    let(:connection_authorization) do
      create :connection_authorization, product: product, integration: 'slack'
    end
    let(:product) { create :product }
    let(:profile) { fixtures.profile(score.id) }
    let(:score) { create :score, product: product }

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
      let(:segment) { create :segment, product: product, score: score }

      describe 'when there are no users matching' do
        let(:subject_ids) { [] }

        it { should be_empty }
      end

      describe 'when a user matches the alert' do
        let!(:user) { fixtures.user('1', 1).profiles(profile) }

        it 'sends 1 alert' do
          should eq [{
            email: nil,
            group_id: nil,
            group_name: nil,
            hubspot_id: nil,
            hubspot_owner_id: nil,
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
      let!(:user) { fixtures.user('1', 1).profiles(profile).group(group) }
      let(:alert) { create :alert, alert_params }
      let(:alert_params) { default_alert_params }
      let(:default_alert_params) do
        {
          channel: 'slack',
          connection_authorization: connection_authorization,
          custom_filter: {
            operands: [{ type: 'event', event: 'visited_site' }],
            type: 'and'
          },
          filter_type: 'custom',
          frequency: 'realtime',
          product: product,
          scope: 'account',
          score: score
        }
      end
      let(:subject_ids) { [1] }

      it 'sends 1 alert' do
        should eq [{
          active_users: 0,
          hubspot_id: nil,
          hubspot_owner_id: nil,
          id: 1,
          name: nil,
          score: 0.0,
          score_change: 0.0,
          total_users: 1,
          tracking_id: '1'
        }]
      end

      describe 'with adoption as a custom trait' do
        let(:alert_params) do
          default_alert_params.merge(display_traits: %i[adoption_rate_recent])
        end

        it 'sends 1 alert' do
          should eq [{
            adoption_rate_recent: 0.0,
            hubspot_id: nil,
            hubspot_owner_id: nil,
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
