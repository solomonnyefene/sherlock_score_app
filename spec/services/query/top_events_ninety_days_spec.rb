require 'rails_helper'

RSpec.describe Query::TopEventsNinetyDays do
  let(:instance) { described_class.new(params) }
  let(:params) { { profile_id: profile.id } }

  describe '.new' do
    subject { instance }

    it 'raises an error without params' do
      expect { described_class.new }.to raise_error(ArgumentError)
    end
  end

  describe '#sql' do
    let!(:group) { fixtures.group('test') }
    let!(:user) do
      fixtures
        .user(1)
        .group(group)
        .profiles(profile)
        .events_by_day(page_view: [0, -1], signed_up: [0], old_event: [-91])
    end
    let(:profile) do
      fixtures
        .profile(score.id)
        .weights(
          old_event: 100,
          page_view: 1,
          signed_up: 10
        )
    end
    let(:score) { create(:score) }

    subject { Query::Executor.new(connection, instance).all }

    it { should eq [{ 'top_events_90_days' => 'signed_up,page_view', 'group_id' => group.id }] }
  end
end
