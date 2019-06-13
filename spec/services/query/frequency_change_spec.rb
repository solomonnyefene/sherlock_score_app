require 'rails_helper'

RSpec.describe Query::FrequencyChange do
  let(:profile) { fixtures.profile(1) }
  let(:params) { { lookback: 7, profile_id: profile.id } }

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
end
