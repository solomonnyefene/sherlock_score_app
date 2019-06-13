require 'rails_helper'

RSpec.describe Query::FrequencyChange do
  let(:default_params) { { lookback: 7, profile_id: profile.id } }
  let(:params) { default_params }
  let(:profile) { fixtures.profile(1) }

  subject { factory.frequency_change(params).first }

  describe 'with no events tracked' do
    it { is_expected.to be_nil }
  end

  describe 'with a single event in the score lookback period and 2 in the previous one' do
    let(:user) { fixtures.user(1) }

    before do
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1, -7, -8, -14])
    end

    it 'returns the active_days for this period' do
      is_expected.to match(a_hash_including("days_active" => 1))
    end

    it 'returns the change in activity as -50' do
      is_expected.to match(a_hash_including("changed" => -50))
    end
  end

  describe 'with two users associated with different groups completing the same event' do
    let(:another_user) { fixtures.user(2).group('another-group') }
    let(:group) { fixtures.group('acme') }
    let(:params) { default_params.merge(group_id: group.id) }
    let(:user) { fixtures.user(1).group(group) }

    before do
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1])
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: another_user.id })
      another_user.events_by_day(visited_site: [-1])
    end

    it 'only counts the matching group' do
      is_expected.to eq(
        { "days_active" => 1, "previous_days_active" => 0, "changed" => 0.0 }
      )
    end
  end

  describe 'with two users associated with the same group completing the same event' do
    let(:another_user) { fixtures.user(2).group(group) }
    let(:group) { fixtures.group('acme') }
    let(:user) { fixtures.user(1).group(group) }

    before do
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1])
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: another_user.id })
      another_user.events_by_day(visited_site: [-2])
    end

    describe 'filtering by user_id' do
      let(:params) { default_params.merge(user_id: user.id) }

      it 'only counts the matching user' do
        is_expected.to eq(
          { "days_active" => 1, "previous_days_active" => 0, "changed" => 0.0 }
        )
      end
    end

    describe 'filtering by group and user' do
      let(:params) { default_params.merge(group_id: 'random', user_id: user.id) }

      it 'ignores the group and only counts the matching user' do
        is_expected.to eq(
          { "days_active" => 1, "previous_days_active" => 0, "changed" => 0.0 }
        )
      end
    end
  end
end
