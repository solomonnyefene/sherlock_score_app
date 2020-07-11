require 'rails_helper'

RSpec.describe Connections::SegmentWorker do
  describe '#perform' do
    let(:api) { instance_double(Providers::Segment) }
    let(:auth) do
      create(:connection_authorization, metadata: { write_key: write_key })
    end
    let(:write_key) { 'xyzzy' }

    before do
      expect(Providers::Segment).to receive(:new).with(write_key).and_return(
        api
      )
    end

    subject { described_class.new.perform(Oj.load(result.to_json)) }

    let(:result) do
      {
        connection_authorization_id: auth.id,
        groups: groups,
        score_name: 'All Users',
        users: users
      }
    end

    let(:users) do
      [
        {
          activation_rate: 0.3,
          adoption_rate_overall: 0.75,
          adoption_rate_recent: 0.25,
          email: 'foo@bar.com',
          last_seen: '2019-01-19',
          score: 0.3125,
          segments: %w[Foo Bar],
          tracking_id: '123'
        },
        { tracking_id: '456', segments: [], score: 0.5 },
        { tracking_id: '789', segments: [], score: 0.75 },
        { tracking_id: '000', segments: [], score: 1.0 }
      ]
    end

    let(:groups) do
      [
        {
          activation_rate: 0.3,
          adoption_rate_overall: 0.75,
          adoption_rate_recent: 0.25,
          last_seen: '2019-01-19',
          score: 0.3125,
          segments: %w[Foo Bar],
          tracking_id: '12',
          user_tracking_ids: ['1', '2', '3']
        },
        { tracking_id: '45', segments: [], score: 0.5, user_tracking_ids: ['4'] },
        { tracking_id: '78', segments: [], score: 0.75, user_tracking_ids: ['5'] },
        { tracking_id: '00', segments: [], score: 1.0, user_tracking_ids: [] }
      ]
    end

    it 'includes it as a trait' do
      expect(api).to receive(:batch).with(
        [
          {
            type: 'identify',
            userId: '123',
            traits: {
              'Sherlock_AllUsers_Segments' => 'Foo, Bar',
              'Sherlock_AllUsers_Score' => 31.3,
              'Sherlock_AllUsers_LastActive' => '2019-01-19',
              'Sherlock_AllUsers_Activation' => 30.0,
              "Sherlock_AllUsers_ActiveUsers" => 0,
              "Sherlock_AllUsers_TotalUsers" => 0,
              "Sherlock_AllUsers_Frequency" => 0,
              'Sherlock_AllUsers_Adoption_Recent' => 25.0,
              'Sherlock_AllUsers_Adoption_Ever' => 75.0,
              'email' => 'foo@bar.com'
            },
            context: { active: false }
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
              'Sherlock_AllUsers_Adoption_Ever' => 0.0,
              "Sherlock_AllUsers_ActiveUsers" => 0,
              "Sherlock_AllUsers_TotalUsers" => 0,
              "Sherlock_AllUsers_Frequency" => 0,
            },
            context: { active: false }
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
              'Sherlock_AllUsers_Adoption_Ever' => 0.0,
              "Sherlock_AllUsers_ActiveUsers" => 0,
              "Sherlock_AllUsers_TotalUsers" => 0,
              "Sherlock_AllUsers_Frequency" => 0,
            },
            context: { active: false }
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
              'Sherlock_AllUsers_Adoption_Ever' => 0.0,
              "Sherlock_AllUsers_ActiveUsers" => 0,
              "Sherlock_AllUsers_TotalUsers" => 0,
              "Sherlock_AllUsers_Frequency" => 0,
            },
            context: { active: false }
          }
        ]
      ).ordered

      expect(api).to receive(:batch).with(
        [
          {
            type: 'group',
            userId: '1',
            groupId: '12',
            traits: {
              'Sherlock_AllUsers_Segments' => 'Foo, Bar',
              'Sherlock_AllUsers_Score' => 31.3,
              'Sherlock_AllUsers_LastActive' => '2019-01-19',
              'Sherlock_AllUsers_Activation' => 30.0,
              'Sherlock_AllUsers_Adoption_Recent' => 25.0,
              'Sherlock_AllUsers_Adoption_Ever' => 75.0,
              "Sherlock_AllUsers_ActiveUsers" => 0,
              "Sherlock_AllUsers_TotalUsers" => 0,
              "Sherlock_AllUsers_Frequency" => 0,
            }
          },
          {
            type: 'group',
            userId: '2',
            groupId: '12',
            traits: {
              'Sherlock_AllUsers_Segments' => 'Foo, Bar',
              'Sherlock_AllUsers_Score' => 31.3,
              'Sherlock_AllUsers_LastActive' => '2019-01-19',
              'Sherlock_AllUsers_Activation' => 30.0,
              'Sherlock_AllUsers_Adoption_Recent' => 25.0,
              'Sherlock_AllUsers_Adoption_Ever' => 75.0,
              "Sherlock_AllUsers_ActiveUsers" => 0,
              "Sherlock_AllUsers_TotalUsers" => 0,
              "Sherlock_AllUsers_Frequency" => 0,
            }
          },
          {
            type: 'group',
            userId: '3',
            groupId: '12',
            traits: {
              'Sherlock_AllUsers_Segments' => 'Foo, Bar',
              'Sherlock_AllUsers_Score' => 31.3,
              'Sherlock_AllUsers_LastActive' => '2019-01-19',
              'Sherlock_AllUsers_Activation' => 30.0,
              'Sherlock_AllUsers_Adoption_Recent' => 25.0,
              'Sherlock_AllUsers_Adoption_Ever' => 75.0,
              "Sherlock_AllUsers_ActiveUsers" => 0,
              "Sherlock_AllUsers_TotalUsers" => 0,
              "Sherlock_AllUsers_Frequency" => 0,
            }
          },
          {
            type: 'group',
            userId: '4',
            groupId: '45',
            traits: {
              'Sherlock_AllUsers_Segments' => '',
              'Sherlock_AllUsers_Score' => 50.0,
              'Sherlock_AllUsers_LastActive' => '',
              'Sherlock_AllUsers_Activation' => 0.0,
              'Sherlock_AllUsers_Adoption_Recent' => 0.0,
              'Sherlock_AllUsers_Adoption_Ever' => 0.0,
              "Sherlock_AllUsers_ActiveUsers" => 0,
              "Sherlock_AllUsers_TotalUsers" => 0,
              "Sherlock_AllUsers_Frequency" => 0,
            }
          },
          {
            type: 'group',
            userId: '5',
            groupId: '78',
            traits: {
              'Sherlock_AllUsers_Segments' => '',
              'Sherlock_AllUsers_Score' => 75.0,
              'Sherlock_AllUsers_LastActive' => '',
              'Sherlock_AllUsers_Activation' => 0.0,
              'Sherlock_AllUsers_Adoption_Recent' => 0.0,
              'Sherlock_AllUsers_Adoption_Ever' => 0.0,
              "Sherlock_AllUsers_ActiveUsers" => 0,
              "Sherlock_AllUsers_TotalUsers" => 0,
              "Sherlock_AllUsers_Frequency" => 0,
            }
          }
        ]
      ).ordered

      subject
    end
  end
end
