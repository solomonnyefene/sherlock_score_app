require 'rails_helper'

RSpec.describe Query::EventUsage do
  let(:instance) { described_class.new(params) }
  let(:params) do
    { direction: direction, lookback: score.lookback, profile_id: profile.id }
  end
  let(:profile) { fixtures.profile(score.id) }
  let(:score) { create(:score) }

  describe '.new' do
    subject { instance }

    it 'raises an error without params' do
      expect { described_class.new }.to raise_error(ArgumentError)
    end
  end

  describe '#sql' do
    let!(:group) { fixtures.group('test') }
    subject { Query::Executor.new(connection, instance).all }

    describe 'decreased' do
      let!(:user) do
        fixtures.user('1').events_by_day(
          visited_site: [0, -7, -8, -9], page_view: [-7]
        ).group(group).profiles(profile)
      end
      let(:direction) { :decreased }

      it do
        should eq [
                    {
                      'event_usage_decreased' => 'page_view,visited_site',
                      'group_id' => group.id
                    }
                  ]
      end
    end

    describe 'increased' do
      let!(:user) do
        fixtures.user('1').events_by_day(
          visited_site: [0, -6, -8], page_view: [0, -1]
        ).group(group).profiles(profile)
      end
      let(:direction) { :increased }

      it do
        should eq [
                    {
                      'event_usage_increased' => 'page_view,visited_site',
                      'group_id' => group.id
                    }
                  ]
      end
    end
  end
end
