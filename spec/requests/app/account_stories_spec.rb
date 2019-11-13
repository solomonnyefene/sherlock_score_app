require 'rails_helper'

RSpec.describe 'app/account_stories' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let!(:score) do
    create(:score, product: product)
  end
  let(:user) { create(:user, :registered) }

  describe 'GET /app/scores/:score_id/account_stories/:id' do
    let!(:profile) do
      fixtures.profile(score.id).weights("visited site" => 1, page_view: 1)
    end
    let!(:tracked_user) do
      fixtures
        .user('1')
        .calculations(profile, last_seen: -1, score: 1, score_change: 0.5)
        .events_all_time("visited site" => 1)
        .events_by_day("visited site" => [0, -1, -7], page_view: [-7])
        .group(group)
        .profiles(score.id)
        .traits(email: 'user1@example.com', name: 'Last User')
    end
    let(:group) do
      fixtures
        .group('acme')
        .calculations(
          profile,
          event_usage_decreased: 'page_view',
          event_usage_increased: 'visited site',
          events_not_triggered: 'page_view',
          top_events_90_days: 'visited site,page_view'
        )
        .traits(account_name: 'Acme')
    end
    let(:url) { "/app/scores/#{score.id}/account_stories/#{group.id}" }

    before do
      allow(Gatekeeper).to receive(:enabled?).and_return(true)
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get url
      end

      describe 'the response keys' do
        subject { json.keys }

        it { should include :activation_rate }
        it { should include :active_user_increase }
        it { should include :adoption_rate_all_time }
        it { should include :adoption_rate_recent }
        it { should include :event_usage_decreased }
        it { should include :event_usage_increased }
        it { should include :first_seen }
        it { should include :incomplete_steps }
        it { should include :last_active_user_name }
        it { should include :last_seen }
        it { should include :lookback }
        it { should include :most_engaged_user_name }
        it { should include :most_engaging_events_not_used }
        it { should include :most_engaging_events_used }
        it { should include :name }
        it { should include :newly_active_user_list }
        it { should include :newly_inactive_user_list }
        it { should include :recently_disengaged_user_list }
        it { should include :recently_engaged_user_list }
        it { should include :recently_engaged_events }
        it { should include :score }
        it { should include :score_change_30d }
        it { should include :score_change_7d }
        it { should include :top_events_90_days }
        it { should include :top_events_all_time }
      end

      describe '->last_active_user_name' do
        subject { json[:last_active_user_name] }

        it { should eq 'Last User' }
      end

      describe '->top_events_90_days' do
        subject { json[:top_events_90_days] }

        it { should eq ['visited site', 'page_view'] }
      end

      describe '->top_events_all_time' do
        subject { json[:top_events_all_time] }

        it { should eq ['visited site'] }
      end

      describe '->most_engaged_user_name' do
        subject { json[:most_engaged_user_name] }

        it { should eq 'Last User' }
      end

      describe '->events_not_triggered' do
        subject { json[:events_not_triggered] }

        it { should eq ['page_view'] }
      end

      describe '->recently_engaged_events' do
        subject { json[:recently_engaged_events] }

        it { should eq ['page_view', 'visited site'] }
      end

      describe '->most_engaging_events_not_used' do
        subject { json[:most_engaging_events_not_used] }

        it { should eq ['page_view'] }
      end

      describe '->event_usage_decreased' do
        subject { json[:event_usage_decreased] }

        it { should eq ['page_view'] }
      end

      describe '->event_usage_increased' do
        subject { json[:event_usage_increased] }

        it { should eq ['visited site'] }
      end
    end
  end
end
