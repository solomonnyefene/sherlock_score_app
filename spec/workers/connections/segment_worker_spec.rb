require 'rails_helper'

RSpec.describe Connections::SegmentWorker do
  describe '#perform' do
    let(:access_token) { 'xyzzy' }

    let(:auth) { create(:connection_authorization, credentials: { access_token: access_token }) }

    let(:api) { instance_double(Providers::Segment) }

    before { expect(Providers::Segment).to receive(:new).with(access_token).and_return(api) }

    subject { described_class.new.perform(Oj.load(result.to_json)) }

    let(:result) do
      {
        users: users,
        groups: groups,
        connection_authorization_id: auth.id,
        score_name: 'All Users'
      }
    end

    let(:users) do
      [
        {
          tracking_id: '123',
          email: 'foo@bar.com',
          segments: %w[Foo Bar],
          score: 0.3125,
          last_seen: '2019-01-19',
          adoption_rate_recent: 0.25,
          adoption_rate_overall: 0.75,
          activation_rate: 0.3
        },
        {
          tracking_id: '456',
          segments: [],
          score: 0.5
        },
        {
          tracking_id: '789',
          segments: [],
          score: 0.75
        },
        {
          tracking_id: '000',
          segments: [],
          score: 1.0
        },
      ]
    end

    let(:groups) do
      [
        {
          tracking_id: '12',
          segments: %w[Foo Bar],
          score: 0.3125,
          last_seen: '2019-01-19',
          adoption_rate_recent: 0.25,
          adoption_rate_overall: 0.75,
          activation_rate: 0.3
        },
        {
          tracking_id: '45',
          segments: [],
          score: 0.5
        },
        {
          tracking_id: '78',
          segments: [],
          score: 0.75
        },
        {
          tracking_id: '00',
          segments: [],
          score: 1.0
        },
      ]
    end

    it 'includes it as a trait' do
      expect(api).to receive(:batch).with([
        {
          type: 'identify',
          userId: '123',
          traits: {
            'Sherlock_AllUsers_Segments' => 'Foo, Bar',
            'Sherlock_AllUsers_Score' => 31.3,
            'Sherlock_AllUsers_LastActive' => '2019-01-19',
            'Sherlock_AllUsers_Activation' => 30.0,
            'Sherlock_AllUsers_Adoption_Recent' => 25.0,
            'Sherlock_AllUsers_Adoption_Ever' => 75.0,
            'email' => 'foo@bar.com'
          },
          context: {
            active: false
          }
        },
        {
          type: 'identify',
          userId: '456',
          traits: {
            'Sherlock_AllUsers_Segments' => '',
            'Sherlock_AllUsers_Score' => 50.0,
            'Sherlock_AllUsers_LastActive' => '',
            'Sherlock_AllUsers_Activation' => 0.0,
            'Sherlock_AllUsers_Adoption_Recent' => 0.0,
            'Sherlock_AllUsers_Adoption_Ever' => 0.0
          },
          context: {
            active: false
          }
        },
        {
          type: 'identify',
          userId: '789',
          traits: {
            'Sherlock_AllUsers_Segments' => '',
            'Sherlock_AllUsers_Score' => 75.0,
            'Sherlock_AllUsers_LastActive' => '',
            'Sherlock_AllUsers_Activation' => 0.0,
            'Sherlock_AllUsers_Adoption_Recent' => 0.0,
            'Sherlock_AllUsers_Adoption_Ever' => 0.0
          },
          context: {
            active: false
          }
        },
        {
          type: 'identify',
          userId: '000',
          traits: {
            'Sherlock_AllUsers_Segments' => '',
            'Sherlock_AllUsers_Score' => 100.0,
            'Sherlock_AllUsers_LastActive' => '',
            'Sherlock_AllUsers_Activation' => 0.0,
            'Sherlock_AllUsers_Adoption_Recent' => 0.0,
            'Sherlock_AllUsers_Adoption_Ever' => 0.0
          },
          context: {
            active: false
          }
        }
      ]).ordered

      expect(api).to receive(:batch).with([
        {
          type: 'group',
          groupId: '12',
          traits: {
            'Sherlock_AllUsers_Segments' => 'Foo, Bar',
            'Sherlock_AllUsers_Score' => 31.3,
            'Sherlock_AllUsers_LastActive' => '2019-01-19',
            'Sherlock_AllUsers_Activation' => 30.0,
            'Sherlock_AllUsers_Adoption_Recent' => 25.0,
            'Sherlock_AllUsers_Adoption_Ever' => 75.0
          }
        },
        {
          type: 'group',
          groupId: '45',
          traits: {
            'Sherlock_AllUsers_Segments' => '',
            'Sherlock_AllUsers_Score' => 50.0,
            'Sherlock_AllUsers_LastActive' => '',
            'Sherlock_AllUsers_Activation' => 0.0,
            'Sherlock_AllUsers_Adoption_Recent' => 0.0,
            'Sherlock_AllUsers_Adoption_Ever' => 0.0
          }
        },
        {
          type: 'group',
          groupId: '78',
          traits: {
            'Sherlock_AllUsers_Segments' => '',
            'Sherlock_AllUsers_Score' => 75.0,
            'Sherlock_AllUsers_LastActive' => '',
            'Sherlock_AllUsers_Activation' => 0.0,
            'Sherlock_AllUsers_Adoption_Recent' => 0.0,
            'Sherlock_AllUsers_Adoption_Ever' => 0.0
          }
        },
        {
          type: 'group',
          groupId: '00',
          traits: {
            'Sherlock_AllUsers_Segments' => '',
            'Sherlock_AllUsers_Score' => 100.0,
            'Sherlock_AllUsers_LastActive' => '',
            'Sherlock_AllUsers_Activation' => 0.0,
            'Sherlock_AllUsers_Adoption_Recent' => 0.0,
            'Sherlock_AllUsers_Adoption_Ever' => 0.0
          }
        }
      ]).ordered

      subject
    end
  end
end
