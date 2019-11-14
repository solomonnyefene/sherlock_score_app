require 'rails_helper'

RSpec.describe Query::RecentlyEngagedEvents do
  let(:instance) { described_class.new(params) }
  let(:params) { { profile_id: profile.id } }

  describe '.new' do
    subject { instance }

    it 'raises an error without params' do
      expect { described_class.new }.to raise_error(ArgumentError)
    end
  end

  describe '#sql' do
    let!(:user1) do
      fixtures
        .user('123', 3)
        .calculations(profile, score: 0.2, score_change: 0.4)
        .events_by_day(page_view: [0])
        .group(group)
        .profiles(profile)
    end
    let(:group) { fixtures.group('test') }
    let(:profile) do
      fixtures
        .profile('1')
        .weights(
          page_view: 1,
          signed_up: 10
        )
    end

    subject { Query::Executor.new(connection, instance).all }

    it { should eq [{ 'group_id' => group.id, 'recently_engaged_events' => 'page_view' }] }
  end
end
