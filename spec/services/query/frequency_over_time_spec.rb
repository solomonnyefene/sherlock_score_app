require 'rails_helper'

RSpec.describe Query::FrequencyOverTime do
  let(:another_user) { fixtures.user(2).traits(email: 'test2@example.com') }
  let(:profile) { fixtures.profile(1) }
  let(:user) { fixtures.user(1).traits(email: 'test1@example.com') }

  subject do
    factory.frequency_over_time(
      lookback: 7,
      profile_id: profile.id
    ).all
  end

  describe 'with no events tracked' do
    it { is_expected.to eq [] }
  end

  describe 'with a single event in the score lookback period' do
    before do
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1, -7])
    end

    it 'returns the count per day, along with a list of emails' do
      is_expected.to eq [{ "days_ago" => 1, "count" => 1, "emails" => 'test1@example.com' }]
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
      another_user.events_by_day(visited_site: [-2])
    end

    it 'returns the count per day, along with a list of emails' do
      is_expected.to eq [
        {
          "days_ago" => 1,
          "count" => 1,
          "emails" => 'test1@example.com'
        },
        {
          "days_ago" => 2,
          "count" => 1,
          "emails" => 'test2@example.com'
        }
      ]
    end
  end

  describe 'with two users associated with different groups completing the same event' do
    let(:group) { fixtures.group('acme') }

    before do
      user.group(group)
      another_user.group('another-group')
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1])
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: another_user.id })
      another_user.events_by_day(visited_site: [-1])
    end

    subject do
      factory.frequency_over_time(
        group_id: group.id,
        lookback: 7,
        profile_id: profile.id
      ).all
    end

    it 'returns only the matching users' do
      is_expected.to eq [
        { "days_ago" => 1, "count" => 1, "emails" => "test1@example.com" }
      ]
    end
  end
end
