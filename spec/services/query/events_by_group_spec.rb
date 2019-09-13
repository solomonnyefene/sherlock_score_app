require 'rails_helper'

RSpec.describe Query::EventsByGroup do
  let!(:profile) { fixtures.profile('1').weights({ visited_site => 10 }) }
  let(:visited_site) { fixtures.event('visited_site') }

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
    let!(:user) do
      fixtures
        .user('1')
        .traits(display_name: 'Test')
        .group(group)
        .profiles(profile)
        .events_by_day(visited_site: [-4])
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

    describe 'scoping by user' do
      subject do
        factory.events_by_group(
          name_trait: :account_name,
          name_trait_scope: :group,
          profile_id: profile.id,
          scope: :user,
          trait_name: :display_name
        ).first
      end

      it { should match(a_hash_including("count" => 1)) }
      it { should match(a_hash_including("user_id" => user.id)) }
      it { should match(a_hash_including("user_name" => 'Test')) }
      it { should match(a_hash_including("display_name_with_group" => 'Test (Acme)')) }
      it { should match(a_hash_including("name" => 'visited_site')) }
    end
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

  describe 'with events spanning more than 7 days' do
    let!(:group) { fixtures.group('acme').traits(account_name: 'Acme') }
    let!(:user) { fixtures.user('1') }

    before do
      user.group(group)
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [0, -4, -8])
    end

    subject do
      factory
        .events_by_group(profile_id: profile.id)
        .first
    end

    it 'returns the last 7 days by default' do
      should match(a_hash_including("count" => 2))
    end

    describe 'with a lookback of 8 days' do
      subject do
        factory
          .events_by_group(lookback: 8, profile_id: profile.id)
          .first
      end

      it 'returns all events since the lookback' do
        should match(a_hash_including("count" => 3))
      end
    end

    describe 'with a lookback of 0 days' do
      subject do
        factory
          .events_by_group(lookback: 0, profile_id: profile.id)
          .first
      end

      it 'returns all events for today' do
        should match(a_hash_including("count" => 1))
      end
    end
  end

  describe 'with events by groups in different segments' do
    let!(:another_user) { fixtures.user('2') }
    let!(:group) { fixtures.group('acme').traits(account_name: 'Acme') }
    let!(:sherlock) { fixtures.group('sherlock').traits(account_name: 'Sherlock') }
    let!(:user) { fixtures.user('1') }

    before do
      group.segment(profile, 1)
      user.group(group)
      user.events_by_day(visited_site: [-1, -3])

      sherlock.segment(profile, 2)
      another_user.group(sherlock)
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: another_user.id })
      another_user.events_by_day(visited_site: [0, -3])
    end

    subject do
      factory
        .events_by_group(segment_id: 2, profile_id: profile.id)
        .all
    end

    it 'returns all accounts in that segment' do
      expect(subject.count).to eq 1
    end

    it 'returns an account in that the segment' do
      expect(subject.first)
        .to match(a_hash_including("group_name" => "Sherlock"))
    end

    describe 'with scored accounts' do
      before do
        fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
        group.calculations(profile, { score: 0.6 })
        sherlock.calculations(profile, { score: 0.5 })
      end

      subject do
        factory
          .events_by_group(profile_id: profile.id)
          .all
      end

      it 'returns the accounts ordered by score' do
        expect(subject.first['group_name']).to eq 'Acme'
        expect(subject.last['group_name']).to eq 'Sherlock'
      end
    end

    describe 'with scored users' do
      before do
        fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
        user.calculations(profile, { score: 0.6 })
        another_user.calculations(profile, { score: 0.5 })
      end

      subject do
        factory
          .events_by_group(profile_id: profile.id, scope: 'user')
          .all
      end

      it 'returns them ordered by score' do
        expect(subject.first['user_id']).to eq user.id
        expect(subject.last['user_id']).to eq another_user.id
      end
    end

    describe 'using -1 to represent the active segment' do
      before do
        fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
        user.events_by_day(visited_site: [-1, -3])
        group.calculations(profile, { score: 0.3 })
      end

      subject do
        factory
          .events_by_group(segment_id: -1, profile_id: profile.id)
          .all
      end

      it 'returns only active accounts' do
        expect(subject.count).to eq 1
      end

      it 'returns the active account' do
        expect(subject.first).to match(a_hash_including("group_name" => "Acme"))
      end
    end
  end

  describe 'when the same event is triggered by 2 users in the same group' do
    let!(:another_user) { fixtures.user('2') }
    let!(:group) { fixtures.group('acme').traits(account_name: 'Acme') }
    let!(:user) { fixtures.user('1') }

    before do
      user.group(group)
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      user.events_by_day(visited_site: [-1, -3, -5])

      another_user.group(group)
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: another_user.id })
      another_user.events_by_day(visited_site: [-1, -3])
    end

    subject do
      factory.events_by_group(profile_id: profile.id).first
    end

    it 'sums the event count' do
      should match(a_hash_including("count" => 5))
    end
  end
end
