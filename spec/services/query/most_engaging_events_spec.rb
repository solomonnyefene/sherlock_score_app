require 'rails_helper'

RSpec.describe Query::MostEngagingEvents do
  let(:instance) { described_class.new(params) }
  let(:params) { { profile_id: profile.id } }

  describe '.new' do
    subject { instance }

    it 'raises an error without params' do
      expect { described_class.new }.to raise_error(ArgumentError)
    end
  end

  describe '#sql' do
    let!(:user) do
      fixtures
        .user('user@example.com', 1)
        .group(group)
        .profiles(profile)
        .events_by_day(page_view: [0, -1], signed_up: [0], old_event: [-7])
    end
    let(:group) { fixtures.group('test', 2) }
    let(:profile) do
      fixtures
        .profile(score.id)
        .weights(
          deleted: 1,
          old_event: 100,
          page_view: 1,
          signed_up: 10
        )
    end
    let(:score) { create(:score) }

    subject { Query::Executor.new(connection, instance).all }

    describe 'used' do
      let(:params) do
        { lookback: score.lookback, not_used: false, profile_id: profile.id }
      end

      it 'returns events in the current period ordered by score' do
        should eq [
          {
            'most_engaging_events_used' => 'signed_up,page_view',
            'group_id' => group.id
          }
        ]
      end
    end

    describe 'not used' do
      let!(:another_user) do
        fixtures
          .user(2)
          .group(another_group)
          .profiles(profile)
          .events_by_day(signed_up: [0, -7], old_event: [-7])
      end
      let(:another_group) { fixtures.group('another', 1) }
      let(:params) do
        { lookback: score.lookback, not_used: true, profile_id: profile.id }
      end

      it 'returns events not used in the current period ordered by score' do
        should eq [
          {
            'most_engaging_events_not_used' => 'old_event,deleted,page_view',
            'group_id' => another_group.id
          },
          {
            'most_engaging_events_not_used' => 'old_event,deleted',
            'group_id' => group.id
          }
        ]
      end
    end

    describe 'scoped to user' do
      let!(:another_user) do
        fixtures
          .user('another@example.com', 2)
          .group(group)
          .profiles(profile)
          .events_by_day(deleted: [0, -1], page_view: [0, -7, -8])
      end
      let(:params) do
        { lookback: score.lookback, profile_id: profile.id, scope: :user }
      end

      it 'returns events in the current period ordered by score' do
        should eq [
          {
            'most_engaging_events_used' => 'signed_up,page_view',
            'user_id' => user.id
          },
          {
            'most_engaging_events_used' => 'deleted,page_view',
            'user_id' => another_user.id
          }
        ]
      end

      describe 'querying for events not used' do
        let(:params) do
          { lookback: score.lookback, not_used: true, profile_id: profile.id, scope: :user }
        end

        it 'returns events not used in the current period ordered by score' do
          should eq [
            {
              'most_engaging_events_not_used' => 'old_event,deleted',
              'user_id' => user.id
            },
            {
              'most_engaging_events_not_used' => 'old_event,signed_up',
              'user_id' => another_user.id
            }
          ]
        end
      end
    end
  end
end
