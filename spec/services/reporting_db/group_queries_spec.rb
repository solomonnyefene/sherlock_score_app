require 'rails_helper'

RSpec.describe ReportingDB::GroupQueries do
  let(:profile) { fixtures.profile(1) }

  describe '#groups' do
    let(:display_trait) { 'name' }
    let(:trait_scope) { 'group' }
    let(:options) { {} }

    let(:results) do
      db.groups(profile_id: profile.id, display_trait: display_trait, trait_scope: trait_scope, **options)
    end

    subject { results.map(&:symbolize_keys) }

    context 'when there are no groups' do
      it_behaves_like :no_results
    end

    context 'when there are groups' do
      let!(:group1) { fixtures.group('acme', id = 1) }
      let!(:group2) { fixtures.group('xyz', id = 2) }
      let!(:group3) { fixtures.group('abc', id = 3) }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }
        let!(:user4) { fixtures.user('000', id = 4) }
        let!(:user5) { fixtures.user('023', id = 5) }
        let!(:user6) { fixtures.user('045', id = 6) }

        context 'when the users do not belong to groups' do
          it_behaves_like :no_results
        end

        context 'when the users belong to groups' do
          before do
            group1.users(user1, user2, user3, user5)
            group2.users(user4)
            group3.users(user6)
          end

          context 'when the users are inactive' do
            context 'when the users do not belong to the profile' do
              it_behaves_like :no_results
            end

            context 'when users belong to the profile' do
              before do
                user1.profiles(profile)
                user2.profiles(profile)
                user3.profiles(profile)
                user4.profiles(profile)
                user5.profiles(profile)
                user6.profiles(profile)
              end

              context 'when the users are inactive' do
                it 'is a list of groups' do
                  expect(subject).to eq [
                    {
                      id: 1,
                      name: nil,
                      score: 0.0,
                      score_yesterday: 0.0,
                      score_last_period: 0.0,
                      score_change: 0.0,
                      total_score: 0.0,
                      total_users: 4,
                      active_users: 0,
                      active_user_percentage: 0.0,
                      tracking_id: 'acme',
                      segments: nil
                    },
                    {
                      id: 2,
                      name: nil,
                      score: 0.0,
                      score_yesterday: 0.0,
                      score_last_period: 0.0,
                      score_change: 0.0,
                      total_score: 0.0,
                      total_users: 1,
                      active_users: 0,
                      active_user_percentage: 0.0,
                      tracking_id: 'xyz',
                      segments: nil
                    },
                    {
                      id: 3,
                      name: nil,
                      score: 0.0,
                      score_yesterday: 0.0,
                      score_last_period: 0.0,
                      score_change: 0.0,
                      total_score: 0.0,
                      total_users: 1,
                      active_users: 0,
                      active_user_percentage: 0.0,
                      tracking_id: 'abc',
                      segments: nil
                    }
                  ]
                end

                context 'when the groups have a name' do
                  subject { results.map { |row| row['name'] } }

                  before do
                    group1.traits(name: 'ACME')
                    group2.traits(name: 'xyz')

                    user1.traits(account_name: 'acme inc.')
                    user4.traits(account_name: 'XYZ corporation')
                  end

                  context 'when using a group-scoped trait' do
                    it 'retrieves the correct name' do
                      expect(subject).to eq ['ACME', 'xyz', nil]
                    end
                  end

                  context 'when using a user-scoped trait' do
                    let(:display_trait) { 'account_name' }
                    let(:trait_scope) { 'user' }

                    it 'retrieves the correct name' do
                      expect(subject).to eq ['acme inc.', 'XYZ corporation', nil]
                    end
                  end
                end
              end

              context 'when the users are active' do
                before do
                  user1.score(profile, raw_score: 1400, score: 0.25, score_yesterday: 0.5, score_last_period: 0.0, score_change: -0.25)
                  user2.score(profile, raw_score: 1200, score: 0.75, score_yesterday: 0.25, score_last_period: 0.25, score_change: 0.5)
                  user3.score(profile, raw_score: 0, score: 0.0, score_yesterday: 0.0, score_last_period: 0.25, score_change: 0.0)
                  user4.score(profile, raw_score: 1400, score: 0.125, score_yesterday: 0.0, score_last_period: 0.0, score_change: -0.125)

                  group1
                    .segment(profile, 23)
                    .segment(profile, 45)

                  group3.segment(profile, 23)
                end

                let(:group1_row) do
                  {
                    id: 1,
                    name: nil,
                    score: 0.5,              # (0.25 + 0.75) / 2 -- user3+5 were inactive so aren't included
                    score_yesterday: 0.375,  # (0.5 + 0.25) / 2 -- user3+5 were inactive so aren't included
                    score_last_period: 0.25, # (0.25 + 0.25) / 2 -- user1 was inactive so isn't included
                    score_change: 0.125,     # score - score_yesterday
                    total_score: 1.0,
                    total_users: 4,
                    active_users: 2,
                    active_user_percentage: 0.5,
                    tracking_id: 'acme',
                    segments: '23,45'
                  }
                end

                let(:group2_row) do
                  {
                    id: 2,
                    name: nil,
                    score: 0.125,
                    score_yesterday: 0.0,
                    score_last_period: 0.0,
                    score_change: 0.125,
                    total_score: 0.125,
                    total_users: 1,
                    active_users: 1,
                    active_user_percentage: 1.0,
                    tracking_id: 'xyz',
                    segments: nil
                  }
                end

                let(:group3_row) do
                  {
                    id: 3,
                    name: nil,
                    score: 0.0,
                    score_yesterday: 0.0,
                    score_last_period: 0.0,
                    score_change: 0.0,
                    total_score: 0.0,
                    total_users: 1,
                    active_users: 0,
                    active_user_percentage: 0.0,
                    tracking_id: 'abc',
                    segments: '23'
                  }
                end

                it 'is a list of groups' do
                  expect(subject).to eq [group1_row, group2_row, group3_row]
                end

                context 'when selecting a subset of groups' do
                  context 'when selecting one group' do
                    let(:options) { {group_id: 2} }

                    it 'is the group' do
                      expect(subject).to eq [group2_row]
                    end
                  end

                  context 'when selecting multiple groups' do
                    let(:options) { {group_id: [1, 2]} }

                    it 'is the groups' do
                      expect(subject).to eq [group1_row, group2_row]
                    end

                    context 'when a group is blacklisted' do
                      before { group1.blacklist }

                      it 'is included' do
                        expect(subject).to eq [group1_row, group2_row]
                      end
                    end
                  end
                end

                context 'when including only active groups' do
                  let(:options) { {active_groups: true} }

                  it 'is a list of active groups' do
                    expect(subject).to eq [group1_row, group2_row]
                  end
                end

                context 'when only including groups in a segment' do
                  let(:options) { {segment_id: 23} }

                  it 'is a list of groups in the segment' do
                    expect(subject).to eq [group1_row, group3_row]
                  end
                end

                context 'when paginating results' do
                  let(:limit) { 2 }

                  let(:options) { {limit: limit, offset: offset} }

                  context 'when starting at zero' do
                    let(:offset) { 0 }

                    it 'is the correct subset of results' do
                      expect(subject).to eq [group1_row, group2_row]
                    end
                  end

                  context 'when starting at one' do
                    let(:offset) { 1 }

                    it 'is the correct subset of results' do
                      expect(subject).to eq [group2_row, group3_row]
                    end
                  end
                end

                context 'when a user is blacklisted' do
                  before { user4.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [group1_row, group3_row]
                  end
                end

                context 'when a group is blacklisted' do
                  before { group2.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [group1_row, group3_row]
                  end
                end

                context 'when sorting results by a custom field' do
                  let(:options) { {by: by, order: order} }

                  context 'when sorting by active users' do
                    let(:by) { 'active_users' }

                    context 'when sorting in ascending order' do
                      let(:order) { 'ASC' }

                      it 'is results in the correct sorted order' do
                        expect(subject).to eq [group3_row, group2_row, group1_row]
                      end
                    end

                    context 'when sorting in descending order' do
                      let(:order) { 'DESC' }

                      it 'is results in the correct sorted order' do
                        expect(subject).to eq [group1_row, group2_row, group3_row]
                      end
                    end
                  end
                end
              end
            end
          end
        end
      end
    end
  end

  describe '#top_groups_by_event' do
    let(:lookback) { 7 }
    let(:limit) { 10 }

    let!(:page_view) { fixtures.event(:page_view) }
    let!(:signed_up) { fixtures.event(:signed_up) }

    let(:display_trait) { 'name' }
    let(:trait_scope) { 'group' }

    let(:event_id) { page_view.id }

    let(:results) do
      db.top_groups_by_event(event_id: event_id, profile_id: profile.id, display_trait: display_trait, trait_scope: trait_scope, lookback: lookback, limit: limit)
    end

    subject { results.map(&:symbolize_keys) }

    context 'when there are no groups' do
      it_behaves_like :no_results
    end

    context 'when there are groups' do
      let!(:group1) { fixtures.group('acme', id = 1) }
      let!(:group2) { fixtures.group('xyz', id = 2) }
      let!(:group3) { fixtures.group('foobar', id = 3) }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123').profiles(profile).traits(email: 'foo@bar.com') }
        let!(:user2) { fixtures.user('456').profiles(profile) }
        let!(:user3) { fixtures.user('000').profiles(profile) }
        let!(:user4) { fixtures.user('012').profiles(profile) }
        let!(:user5) { fixtures.user('034').profiles(profile) }

        context 'when the users are inactive' do
          it_behaves_like :no_results
        end

        context 'when the users are active' do
          before do
            user1
              .events_by_day(page_view: [0, -1, -3, -8], signed_up: 0)
              .score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)

            user2
              .events_by_day(page_view: -1)
              .score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)

            user3
              .events_by_day(page_view: [-1, -2, -3], signed_up: 0)
              .score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)

            user4
              .events_by_day(signed_up: 0)
              .score(profile.id, raw_score: 2000, score: 1.0, score_yesterday: 1.0, score_last_period: 1.0, score_change: 0.0)
          end

          context 'when the users do not belong to the profile' do
            it_behaves_like :no_results
          end

          context 'when the users belong to the profile' do
            before do
              user1.profiles(profile)
              user2.profiles(profile)
              user3.profiles(profile)
              user4.profiles(profile)
              user5.profiles(profile)
            end

            context 'when the users do not belong to groups' do
              it_behaves_like :no_results
            end

            context 'when the users belong to groups' do
              before do
                group1.users(user1, user2)
                group2.users(user3)
                group3.users(user4, user5)
              end

              context 'when counting page views' do
                let(:event_id) { page_view.id }

                it 'is a list of groups with count > 0' do
                  expect(subject).to eq [
                    {
                      id: 1,
                      name: nil,
                      count: 3,
                      score: 0.375,
                      score_yesterday: 0.3125,
                      score_last_period: 0.125,
                      score_change: 0.0625
                    },
                    {
                      id: 2,
                      name: nil,
                      count: 3,
                      score: 0.25,
                      score_yesterday: 0.375,
                      score_last_period: 0.0,
                      score_change: -0.125
                    }
                  ]
                end

                context 'when the groups have a name' do
                  subject { results.map { |row| row['name'] } }

                  before do
                    group1.traits(name: 'ACME')
                    group2.traits(name: 'xyz')

                    user1.traits(account_name: 'acme inc.')
                    user3.traits(account_name: 'XYZ corporation')
                  end

                  context 'when using a group-scoped trait' do
                    it 'retrieves the correct name' do
                      expect(subject).to eq ['ACME', 'xyz']
                    end
                  end

                  context 'when using a user-scoped trait' do
                    let(:display_trait) { 'account_name' }
                    let(:trait_scope) { 'user' }

                    it 'retrieves the correct name' do
                      expect(subject).to eq ['acme inc.', 'XYZ corporation']
                    end
                  end
                end

                context 'when lookback is today only' do
                  let(:lookback) { 0 }

                  it 'is a list of groups who did the event today' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: nil,
                        count: 1,
                        score: 0.375,
                        score_yesterday: 0.3125,
                        score_last_period: 0.125,
                        score_change: 0.0625
                      }
                    ]
                  end
                end

                context 'when limiting results' do
                  let(:limit) { 1 }

                  it 'is the expected number of results' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: nil,
                        count: 3,
                        score: 0.375,
                        score_yesterday: 0.3125,
                        score_last_period: 0.125,
                        score_change: 0.0625
                      }
                    ]
                  end
                end

                context 'when a user is blacklisted' do
                  before { user1.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [
                      {
                        id: 2,
                        name: nil,
                        count: 3,
                        score: 0.25,
                        score_yesterday: 0.375,
                        score_last_period: 0,
                        score_change: -0.125
                      },
                      {
                        id: 1,
                        name: nil,
                        count: 1,
                        score: 0.25,
                        score_yesterday: 0.375,
                        score_last_period: 0.0,
                        score_change: -0.125
                      }
                    ]
                  end
                end

                context 'when a group is blacklisted group' do
                  let!(:group) { group1.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [
                      {
                        id: 2,
                        name: nil,
                        count: 3,
                        score: 0.25,
                        score_yesterday: 0.375,
                        score_last_period: 0,
                        score_change: -0.125
                      }
                    ]
                  end
                end
              end

              context 'when counting sign ups' do
                let(:event_id) { signed_up.id }

                let(:lookback) { 0 }

                it 'is a list of groups' do
                  expect(subject).to eq [
                    {
                      id: 1,
                      name: nil,
                      count: 1,
                      score: 0.375,
                      score_yesterday: 0.3125,
                      score_last_period: 0.125,
                      score_change: 0.0625
                    },
                    {
                      id: 2,
                      name: nil,
                      count: 1,
                      score: 0.25,
                      score_yesterday: 0.375,
                      score_last_period: 0,
                      score_change: -0.125
                    },
                    {
                      id: 3,
                      name: nil,
                      count: 1,
                      score: 1.0,
                      score_yesterday: 1.0,
                      score_last_period: 1.0,
                      score_change: 0.0
                    }
                  ]
                end
              end
            end
          end
        end
      end
    end
  end

  describe '#top_accounts' do
    let(:display_trait) { 'name' }
    let(:trait_scope) { 'group' }
    let(:limit) { 10 }

    let(:results) do
      db.top_accounts(profile.id, display_trait: display_trait, trait_scope: trait_scope, limit: limit)
    end

    subject { results.map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user1) do
        fixtures
          .user('foo@acme.com')
          .profiles(profile)
          .score(profile, raw_score: 1400, score: 0.25, score_yesterday: 0.5, score_last_period: 0.0, score_change: -0.25)
      end

      let!(:user2) do
        fixtures
          .user('bar@acme.com')
          .profiles(profile)
          .score(profile, raw_score: 1200, score: 0.75, score_yesterday: 0.25, score_last_period: 0.25, score_change: 0.5)
      end

      let!(:user3) do
        fixtures
          .user('qux@acme.com')
          .profiles(profile)
          .score(profile, raw_score: 0, score: 0.0, score_yesterday: 0.0, score_last_period: 0.25, score_change: 0.0)
      end

      let!(:user4) do
        fixtures
          .user('abc@xyz.com')
          .profiles(profile)
          .score(profile, raw_score: 1400, score: 0.125, score_yesterday: 0.0, score_last_period: 0.0, score_change: -0.125)
      end

      context 'when there are no groups' do
        it_behaves_like :no_results
      end

      context 'when there are groups' do
        let!(:group1) { fixtures.group('acme', id = 1) }
        let!(:group2) { fixtures.group('xyz', id = 2) }

        context 'when the groups have no users' do
          # note: top_accounts() only shows active accounts
          it_behaves_like :no_results
        end

        context 'when the groups have assigned users' do
          before do
            group1.users(user1, user2, user3)
            group2.users(user4)
          end

          context 'when the groups have no name' do
            it 'is a list of accounts where the name is nil' do
              expect(subject).to eq [
                {
                  id: 1,
                  name: nil,
                  score: 0.5,              # (0.25 + 0.75) / 2 -- user3 was inactive so isn't included
                  score_yesterday: 0.375,  # (0.5 + 0.25) / 2 -- user3 was inactive so isn't included
                  score_last_period: 0.25, # (0.25 + 0.25) / 2 -- user1 was inactive so isn't included
                  score_change: 0.125,     # score - score_yesterday
                },
                {
                  id: 2,
                  name: nil,
                  score: 0.125,
                  score_yesterday: 0.0,
                  score_last_period: 0.0,
                  score_change: 0.125,
                }
              ]
            end
          end

          context 'when the groups have a name' do
            subject { results.map { |row| row['name'] } }

            before do
              group1.traits(name: 'ACME')
              group2.traits(name: 'xyz')

              user1.traits(account_name: 'acme inc.')
              user4.traits(account_name: 'XYZ corporation')
            end

            context 'when using a group-scoped trait' do
              it 'retrieves the correct name' do
                expect(subject).to eq ['ACME', 'xyz']
              end
            end

            context 'when using a user-scoped trait' do
              let(:display_trait) { 'account_name' }
              let(:trait_scope) { 'user' }

              it 'retrieves the correct name' do
                expect(subject).to eq ['acme inc.', 'XYZ corporation']
              end

              context 'when limiting results' do
                let(:limit) { 1 }

                it 'is the expected number of results' do
                  expect(subject).to eq ['acme inc.']
                end
              end
            end
          end
        end
      end
    end
  end
end
