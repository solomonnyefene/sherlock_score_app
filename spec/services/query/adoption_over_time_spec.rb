require 'rails_helper'

RSpec.describe Query::AdoptionOverTime do
  let(:default_params) do
    { days_ago: 1, events: %w[page_view signed_up], lookback: 7, profile_id: profile.id }
  end
  let(:params) { default_params }
  let(:profile) { fixtures.profile(1) }

  subject { factory.adoption_over_time(params).all }

  describe 'when no events have been recorded' do
    it do
      is_expected.to eq [
        { "days_ago" => 0, "adoption_rate" => 0 },
        { "days_ago" => 1, "adoption_rate" => 0 }
      ]
    end
  end

  describe 'when an event has been tracked' do
    let(:user) { fixtures.user('1234') }

    before do
      fixtures.insert(:profile_users, {profile_id: profile.id, user_id: user.id})
      user.events_by_day(page_view: [0], signed_up: [0])
    end

    it 'returns a row for each day in the period' do
      expect(subject.size).to eq(2)
    end

    it do
      is_expected.to eq [
        { "days_ago" => 0, "adoption_rate" => 100 },
        { "days_ago" => 1, "adoption_rate" => 0 }
      ]
    end

    describe 'and another outside the lookback is tracked' do
      before do
        user.events_by_day(page_view: [-9])
      end

      it do
        is_expected.to eq [
          { "days_ago" => 0, "adoption_rate" => 100 },
          { "days_ago" => 1, "adoption_rate" => 0 }
        ]
      end
    end

    describe 'and another not in the scoring profile is tracked' do
      before do
        user.events_by_day(not_tracked: [-1])
      end

      it do
        is_expected.to eq [
          { "days_ago" => 0, "adoption_rate" => 100 },
          { "days_ago" => 1, "adoption_rate" => 0 }
        ]
      end
    end
  end

  describe 'when two events by different groups have been tracked' do
    let(:another_user) { fixtures.user('2').group('another') }
    let(:group) { fixtures.group('acme') }
    let(:params) { default_params.merge(group_id: group.id) }
    let(:user) { fixtures.user('1234').group(group) }

    before do
      fixtures.insert(:profile_users, {profile_id: profile.id, user_id: user.id})
      fixtures.insert(:profile_users, {profile_id: profile.id, user_id: another_user.id})
      user.events_by_day(page_view: [0], signed_up: [0])
      another_user.events_by_day(page_view: [-1])
    end

    it 'only returns results for the matching group' do
      is_expected.to eq [
        { "days_ago" => 0, "adoption_rate" => 100 },
        { "days_ago" => 1, "adoption_rate" => 0 }
      ]
    end
  end

  describe 'when two events by different users have been tracked' do
    let(:another_user) { fixtures.user('2') }
    let(:params) { default_params.merge(user_id: user.id) }
    let(:user) { fixtures.user('1234') }

    before do
      fixtures.insert(:profile_users, {profile_id: profile.id, user_id: user.id})
      fixtures.insert(:profile_users, {profile_id: profile.id, user_id: another_user.id})
      user.events_by_day(page_view: [0])
      another_user.events_by_day(page_view: [-1])
    end

    it 'only returns results for the matching user' do
      is_expected.to eq [
        { "days_ago" => 0, "adoption_rate" => 50 },
        { "days_ago" => 1, "adoption_rate" => 0 }
      ]
    end

    describe 'when trying to filter by group at the same time' do
      let(:params) { default_params.merge(group_id: 'group', user_id: user.id) }

      it 'ignores the group ID and only returns results for the matching user' do
        is_expected.to eq [
          { "days_ago" => 0, "adoption_rate" => 50 },
          { "days_ago" => 1, "adoption_rate" => 0 }
        ]
      end
    end
  end
end
