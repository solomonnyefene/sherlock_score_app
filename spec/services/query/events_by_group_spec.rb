require 'rails_helper'

RSpec.describe Query::EventsByGroup do
  let!(:profile) { fixtures.profile('1') }

  subject { factory.events_by_group(profile_id: profile.id).all }

  it 'returns an Array' do
    should eq []
  end

  describe 'without a profile_id' do
    it 'raises an error' do
      expect { factory.events_by_group }.to raise_error 'missing profile_id'
    end
  end

  describe 'when an account has tracked events' do
    let!(:group) { fixtures.group('acme').traits(account_name: 'Acme') }
    let!(:user) { fixtures.user('1') }

    before do
      user.group(group)
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-4])
    end

    subject do
      factory
        .events_by_group(profile_id: profile.id)
        .first
    end

    it { should match(a_hash_including("count" => 1)) }
    it { should match(a_hash_including("group_id" => group.id)) }
    it { should match(a_hash_including("group_name" => 'Acme')) }
    it { should match(a_hash_including("name" => 'visited_site')) }
  end

  describe 'with a custom trait name' do
    let!(:group) { fixtures.group('acme').traits(company_name: 'Test') }
    let!(:user) { fixtures.user('1') }

    before do
      user.group(group)
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-4])
    end

    subject do
      factory
        .events_by_group(profile_id: profile.id, trait_name: 'company_name')
        .first
    end

    it { should match(a_hash_including("group_name" => 'Test')) }
  end
end
