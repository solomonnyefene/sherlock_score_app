require 'rails_helper'

RSpec.describe Refreshers::GroupScore do
  let!(:score) { create(:score, product: product) }
  let(:group) { fixtures.group('acme') }
  let(:instance) { described_class.new(score, connection) }
  let(:product) { create(:product) }
  let!(:profile) do
    fixtures.profile(score.id).weights(visited_site: 1)
  end
  let(:today) { Time.now.utc.to_i / 86_400 }
  let!(:gatekeeper) { allow(Gatekeeper).to receive(:enabled?).and_return(true) }

  describe '#refresh' do
    describe '->last_seen' do
      subject do
        fixtures
          .select(:group_calculations, :last_seen)
          .first[:last_seen]
      end

      describe 'with the most recent event today' do
        let!(:user) do
          fixtures
            .user('1')
            .events_by_day(visited_site: [0])
            .group(group)
            .profiles(profile)
        end

        before { instance.refresh }

        it { should eq today }
      end

      describe 'with the most recent event outside the lookback window' do
        let!(:user) do
          fixtures
            .user('1')
            .events_by_day(visited_site: [-15])
            .group(group)
            .profiles(profile)
        end

        before { instance.refresh }

        it { should eq(15.days.ago.to_i / 86_400) }
      end
    end

    describe 'events_not_triggered' do
      let!(:user) do
        fixtures
          .user('1')
          .events_by_day(visited_site: [0])
          .group(group)
          .profiles(profile)
      end
      let!(:weights) do
        profile.weights(
          page_view: 1,
          signed_up: 10
        )
      end

      before { instance.refresh }

      subject do
        fixtures.select(:group_calculations, :group_id, :events_not_triggered)
      end

      it do
        should eq [
          { group_id: group.id, events_not_triggered: 'signed_up,page_view' }
        ]
      end
    end

    describe 'event_usage_decreased' do
      let!(:group) { fixtures.group('test') }
      let!(:user) do
        fixtures
          .user('1')
          .events_by_day(visited_site: [0, -7, -8], page_view: [-7])
          .group(group)
          .profiles(profile)
      end

      before { instance.refresh }

      subject do
        fixtures.select(:group_calculations, :group_id, :event_usage_decreased)
      end

      it { should eq [{ group_id: group.id, event_usage_decreased: 'page_view,visited_site' }] }
    end

    describe 'event_usage_increased' do
      let!(:group) { fixtures.group('test') }
      let!(:user) do
        fixtures
          .user('1')
          .events_by_day(visited_site: [0, -6, -8], page_view: [0, -1])
          .group(group)
          .profiles(profile)
      end

      before { instance.refresh }

      subject do
        fixtures.select(:group_calculations, :group_id, :event_usage_increased)
      end

      it { should eq [{ group_id: group.id, event_usage_increased: 'page_view,visited_site' }] }
    end

    describe 'top_events_90_days' do
      let!(:weights) do
        profile
          .weights(
            old_event: 100,
            page_view: 1,
            signed_up: 10
          )
      end
      let!(:user) do
        fixtures
          .user(1)
          .group(group)
          .profiles(profile)
          .events_by_day(page_view: [0, -1], signed_up: [0], old_event: [-91])
      end
      let(:group) { fixtures.group('test') }

      before { instance.refresh }

      subject do
        fixtures.select(:group_calculations, :group_id, :top_events_90_days)
      end

      it { should eq [{ group_id: group.id, top_events_90_days: 'signed_up,page_view' }] }
    end
  end
end
