require 'rails_helper'

RSpec.describe Query::FrequencyOverTime do
  let(:another_user) { fixtures.user(2).traits(email: 'test2@example.com') }
  let(:default_params) { { lookback: 2, profile_id: profile.id } }
  let(:params) { default_params }
  let(:profile) { fixtures.profile(1) }
  let(:user) { fixtures.user(1).traits(email: 'test1@example.com') }

  subject { factory.frequency_over_time(params).all }

  describe 'with no events tracked' do
    it 'returns a list of 0 days' do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 0, "emails" => nil },
        { "days_ago" => 1, "count" => 0, "emails" => nil }
      ]
    end
  end

  describe 'with a single event in the score lookback period' do
    before do
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1])
    end

    it 'returns the count per day, along with a list of emails' do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 0, "emails" => nil },
        { "days_ago" => 1, "count" => 1, "emails" => 'test1@example.com' }
      ]
    end
  end

  describe 'with two users completing the same event in the score lookback period' do
    before do
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1])
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: another_user.id })
      another_user.events_by_day(visited_site: [-1])
    end

    it 'returns the count per day, along with a list of emails' do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 0, "emails" => nil },
        {
          "days_ago" => 1,
          "count" => 2,
          "emails" => 'test1@example.com,test2@example.com'
        }
      ]
    end
  end

  describe 'with two users completing the same event on different days' do
    before do
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1])
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: another_user.id })
      another_user.events_by_day(visited_site: [0])
    end

    it 'returns the count per day, along with a list of emails' do
      is_expected.to eq [
        {
          "days_ago" => 0,
          "count" => 1,
          "emails" => 'test2@example.com'
        },
        {
          "days_ago" => 1,
          "count" => 1,
          "emails" => 'test1@example.com'
        }
      ]
    end

    describe 'filtering by user_id' do
      let(:params) { default_params.merge(user_id: user.id) }

      it 'only returns data for the matching user' do
        is_expected.to eq [
          { "days_ago" => 0, "count" => 0, "emails" => nil },
          {
            "days_ago" => 1,
            "count" => 1,
            "emails" => 'test1@example.com'
          }
        ]
      end
    end
  end

  describe 'with two users associated with different groups completing the same event' do
    let(:group) { fixtures.group('acme') }
    let(:params) { default_params.merge(group_id: group.id) }

    before do
      user.group(group)
      another_user.group('another-group')
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1])
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: another_user.id })
      another_user.events_by_day(visited_site: [-1])
    end

    it 'only returns the matching group data' do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 0, "emails" => nil },
        { "days_ago" => 1, "count" => 1, "emails" => "test1@example.com" }
      ]
    end

    describe 'filtering by user and group' do
      let(:params) do
        default_params.merge(group_id: group.id, user_id: another_user.id)
      end

      it 'ignores the group and returns the matching user data' do
        is_expected.to eq [
          { "days_ago" => 0, "count" => 0, "emails" => nil },
          { "days_ago" => 1, "count" => 1, "emails" => "test2@example.com" }
        ]
      end
    end
  end
end
