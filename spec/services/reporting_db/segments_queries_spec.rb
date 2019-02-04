require 'rails_helper'

RSpec.describe ReportingDB::SegmentsQueries do
  let(:profile) { fixtures.profile(1) }

  let(:some_other_profile) { 2 }

  describe '#segment_account_info' do
    subject { db.segment_account_info(profile.id) }

    context 'when there are no segments' do
      it_behaves_like :no_results
    end

    context 'when there are segments' do
      let(:group1) { fixtures.group('123') }
      let(:group2) { fixtures.group('567') }
      let(:group3) { fixtures.group('890') }

      before do
        group1
          .segment(profile, 1)
          .segment(profile, 2)

        group2
          .segment(profile, 1)

        group3
          .segment(profile, 1)
          .segment(profile, 2)
          .segment(profile, 3)
          .segment(some_other_profile, 4)
      end

      it 'is a list of segments and group counts' do
        expect(subject).to eq(
          1 => {'id' => 1, 'count' => 3},
          2 => {'id' => 2, 'count' => 2},
          3 => {'id' => 3, 'count' => 1}
        )
      end

      context 'when a group is blacklisted' do
        before { group1.blacklist }

        it 'is not included in the counts' do
          expect(subject).to eq(
            1 => {'id' => 1, 'count' => 2},
            2 => {'id' => 2, 'count' => 1},
            3 => {'id' => 3, 'count' => 1}
          )
        end
      end
    end
  end

  describe '#segment_user_info' do
    subject { db.segment_user_info(profile.id) }

    context 'when there are no segments' do
      it_behaves_like :no_results
    end

    context 'when there are segments' do
      let(:user1) { fixtures.user('123') }
      let(:user2) { fixtures.user('567') }
      let(:user3) { fixtures.user('890') }

      before do
        user1
          .segment(profile, 1)
          .segment(profile, 2)

        user2
          .segment(profile, 1)

        user3
          .segment(profile, 1)
          .segment(profile, 2)
          .segment(profile, 3)
          .segment(some_other_profile, 4)
      end

      it 'is a list of segments and user counts' do
        expect(subject).to eq(
          1 => {'id' => 1, 'count' => 3},
          2 => {'id' => 2, 'count' => 2},
          3 => {'id' => 3, 'count' => 1}
        )
      end

      context 'when a user is blacklisted' do
        before { user1.blacklist }

        it 'is not included in the counts' do
          expect(subject).to eq(
            1 => {'id' => 1, 'count' => 2},
            2 => {'id' => 2, 'count' => 1},
            3 => {'id' => 3, 'count' => 1}
          )
        end
      end

      context 'when a user is part of a blacklisted group' do
        before { fixtures.group('1234').users(user1).blacklist }

        it 'is not included in the counts' do
          expect(subject).to eq(
            1 => {'id' => 1, 'count' => 2},
            2 => {'id' => 2, 'count' => 1},
            3 => {'id' => 3, 'count' => 1}
          )
        end
      end
    end
  end

  describe '#segments_by_user' do
    subject { db.segments_by_user(user.id, profile.id) }

    context 'when the user does not exist' do
      let(:user) { double(:user, id: 1) }

      it_behaves_like :no_results
    end

    context 'when the user exists' do
      let!(:user) { fixtures.user('1234').profiles(profile) }

      context 'when the user is not part of any segments' do
        it_behaves_like :no_results
      end

      context 'when the user is part of one segment' do
        before { user.segment(profile, 1) }

        it 'is an array of segment IDs' do
          expect(subject).to eq [1]
        end
      end

      context 'when the user is part of multiple segments' do
        before do
          user
            .segment(profile, 1)
            .segment(profile, 2)
            .segment(profile, 3)
            .segment(some_other_profile, 4)
        end

        it 'is an array of segment IDs' do
          expect(subject).to eq [1, 2, 3]
        end
      end
    end
  end

  describe '#segments_by_group' do
    subject { db.segments_by_group(group.id, profile.id) }

    context 'when the group does not exist' do
      let(:group) { double(:group, id: 1) }

      it_behaves_like :no_results
    end

    context 'when the group exists' do
      let!(:group) { fixtures.group('1234') }

      context 'when the group is not part of any segments' do
        it_behaves_like :no_results
      end

      context 'when the group is part of one segment' do
        before { group.segment(profile, 1) }

        it 'is an array of segment IDs' do
          expect(subject).to eq [1]
        end
      end

      context 'when the group is part of multiple segments' do
        before do
          group
            .segment(profile, 1)
            .segment(profile, 2)
            .segment(profile, 3)
            .segment(some_other_profile, 4)
        end

        it 'is an array of segment IDs' do
          expect(subject).to eq [1, 2, 3]
        end
      end
    end
  end

  describe '#preview_user_segment' do
    let(:limit) { 10 }

    let(:subquery) { 'SELECT 1 UNION ALL SELECT 2' }

    subject { db.preview_user_segment(profile_id: profile.id, subquery: subquery, limit: limit).map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('1234', id = 1).traits(email: 'foo@bar.com') }
      let!(:user2) { fixtures.user('5678', id = 2).traits(name: 'John') }

      context 'when the users are inactive' do
        it 'is a list of users' do
          expect(subject).to eq [
            {
              id: 1,
              tracking_id: '1234',
              email: 'foo@bar.com',
              name: nil,
              display_name: 'foo@bar.com',
              score: nil,
              score_yesterday: nil,
              score_last_period: nil,
              score_change: nil
            },
            {
              id: 2,
              tracking_id: '5678',
              email: nil,
              name: 'John',
              display_name: 'John',
              score: nil,
              score_yesterday: nil,
              score_last_period: nil,
              score_change: nil
            }
          ]
        end
      end

      context 'when the users are active' do
        before do
          user1.score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
          user2.score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
        end

        it 'is a list of users' do
          expect(subject).to eq [
            {
              id: 1,
              tracking_id: '1234',
              email: 'foo@bar.com',
              name: nil,
              display_name: 'foo@bar.com',
              score: 0.5,
              score_yesterday: 0.25,
              score_last_period: 0.125,
              score_change: 0.25
            },
            {
              id: 2,
              tracking_id: '5678',
              email: nil,
              name: 'John',
              display_name: 'John',
              score: 0.25,
              score_yesterday: 0.375,
              score_last_period: 0,
              score_change: -0.125
            }
          ]
        end

        context 'when limiting results' do
          let(:limit) { 1 }

          it 'is the expected number of results' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                name: nil,
                display_name: 'foo@bar.com',
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              }
            ]
          end
        end

        context 'when a subquery is used to filter users' do
          let(:subquery) { 'SELECT 2' }

          it 'is a subset of users' do
            expect(subject).to eq [
              {
                id: 2,
                tracking_id: '5678',
                email: nil,
                name: 'John',
                display_name: 'John',
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end

          context 'when the subquery filters out all users' do
            let(:subquery) { 'SELECT 1000' }

            it_behaves_like :no_results
          end
        end

        context 'when a user is blacklisted' do
          before { user1.blacklist }

          it 'is omitted from results' do
            expect(subject).to eq [
              {
                id: 2,
                tracking_id: '5678',
                email: nil,
                name: 'John',
                display_name: 'John',
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end
        end

        context 'when a user is part of a blacklisted group' do
          let!(:group) { fixtures.group('23').users(user1).blacklist }

          it 'is omitted from results' do
            expect(subject).to eq [
              {
                id: 2,
                tracking_id: '5678',
                email: nil,
                name: 'John',
                display_name: 'John',
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end
        end
      end
    end
  end

  describe '#preview_account_segment' do
    let(:display_trait) { 'name' }
    let(:trait_scope) { 'group' }
    let(:limit) { 10 }

    let(:subquery) { 'SELECT 1 UNION ALL SELECT 2' }

    let(:results) do
      db.preview_account_segment(profile_id: profile.id, display_trait: display_trait, trait_scope: trait_scope, subquery: subquery, limit: limit)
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

            context 'when a subquery is used to filter groups' do
              let(:subquery) { 'SELECT 2' }

              it 'is a subset of users' do
                expect(subject).to eq [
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

              context 'when the subquery filters out all groups' do
                let(:subquery) { 'SELECT 1000' }

                it_behaves_like :no_results
              end
            end

            context 'when a user is blacklisted' do
              before { user4.blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [
                  {
                    id: 1,
                    name: nil,
                    score: 0.5,
                    score_yesterday: 0.375,
                    score_last_period: 0.25,
                    score_change: 0.125,
                  }
                ]
              end
            end

            context 'when a group is blacklisted' do
              before { group2.blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [
                  {
                    id: 1,
                    name: nil,
                    score: 0.5,
                    score_yesterday: 0.375,
                    score_last_period: 0.25,
                    score_change: 0.125,
                  }
                ]
              end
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

  describe '#segment_history' do
    let(:segment_id) { 23 }
    let(:start_timestamp) { 1_400_000_000 }
    let(:end_timestamp) { 1_500_000_000 }
    let(:coalesce) { false }
    let(:leeway) { 0 }

    let(:other_profile) { profile.id + 1 }
    let(:other_segment) { segment_id + 1 }

    subject do
      db.segment_history(
        scope: scope,
        profile_id: profile.id,
        segment_id: segment_id,
        start_timestamp: start_timestamp,
        end_timestamp: end_timestamp,
        coalesce: coalesce,
        leeway: leeway
      )
    end

    context 'when looking at user segment history' do
      let(:scope) { :user }

      context 'when there is no history' do
        it_behaves_like :no_results
      end

      context 'when there is history' do
        before do
          fixtures.insert(:user_segment_history,
            # excluded (because it's history for another segment):
            {profile_id: other_profile, segment_id: other_segment, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :entry, user_id: 1},
            {profile_id: other_profile, segment_id: other_segment, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :entry, user_id: 2},
            {profile_id: other_profile, segment_id: other_segment, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :exit, user_id: 3},

            # excluded (because the range does not fully overlap):
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_350_000_000, end_timestamp: 1_450_000_000, event: :exit, user_id: 1},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_450_000_000, end_timestamp: 1_550_000_000, event: :entry, user_id: 2},

            # included (single events)
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_400_000_000, end_timestamp: 1_500_000_000, event: :entry, user_id: 10},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_401_000_000, end_timestamp: 1_500_000_000, event: :exit, user_id: 20},

            # included (two events):
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_402_000_000, end_timestamp: 1_403_000_000, event: :entry, user_id: 30},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_403_000_000, end_timestamp: 1_404_000_000, event: :exit, user_id: 30},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_405_000_000, end_timestamp: 1_406_000_000, event: :exit, user_id: 40},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_406_000_000, end_timestamp: 1_407_000_000, event: :entry, user_id: 40},

            # included (three events):
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_407_000_000, end_timestamp: 1_408_000_000, event: :entry, user_id: 50},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_408_000_000, end_timestamp: 1_409_000_000, event: :exit, user_id: 50},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_409_000_000, end_timestamp: 1_410_000_000, event: :entry, user_id: 50},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_410_000_000, end_timestamp: 1_411_000_000, event: :exit, user_id: 60},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_411_000_000, end_timestamp: 1_412_000_000, event: :entry, user_id: 60},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_412_000_000, end_timestamp: 1_413_000_000, event: :exit, user_id: 60},

            # included (four events):
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_413_000_000, end_timestamp: 1_414_000_000, event: :entry, user_id: 70},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_414_000_000, end_timestamp: 1_415_000_000, event: :exit, user_id: 70},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_415_000_000, end_timestamp: 1_416_000_000, event: :entry, user_id: 70},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_416_000_000, end_timestamp: 1_417_000_000, event: :exit, user_id: 70},

            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_417_000_000, end_timestamp: 1_418_000_000, event: :exit, user_id: 80},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_418_000_000, end_timestamp: 1_419_000_000, event: :entry, user_id: 80},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_419_000_000, end_timestamp: 1_420_000_000, event: :exit, user_id: 80},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_420_000_000, end_timestamp: 1_421_000_000, event: :entry, user_id: 80},
          )
        end

        context 'when asking for raw history' do
          it 'is history for the segment' do
            expect(subject).to eq [
              {event: :entry, id: 10},
              {event: :exit,  id: 20},
              {event: :entry, id: 30},
              {event: :exit,  id: 30},
              {event: :exit,  id: 40},
              {event: :entry, id: 40},
              {event: :entry, id: 50},
              {event: :exit,  id: 50},
              {event: :entry, id: 50},
              {event: :exit,  id: 60},
              {event: :entry, id: 60},
              {event: :exit,  id: 60},
              {event: :entry, id: 70},
              {event: :exit,  id: 70},
              {event: :entry, id: 70},
              {event: :exit,  id: 70},
              {event: :exit,  id: 80},
              {event: :entry, id: 80},
              {event: :exit,  id: 80},
              {event: :entry, id: 80}
            ]
          end
        end

        context 'when asking for coalesced history' do
          let(:coalesce) { true }

          # note: user 30, 40, 70 and 80 had events that cancelled each other out

          it 'is coalesced history for the segment' do
            expect(subject).to eq [
              {event: :entry, id: 10},
              {event: :exit,  id: 20},
              {event: :entry, id: 50},
              {event: :exit,  id: 60}
            ]
          end
        end
      end
    end

    context 'when looking at group segment history' do
      let(:scope) { :group }

      context 'when there is no history' do
        it_behaves_like :no_results
      end

      context 'when there is history' do
        before do
          fixtures.insert(:group_segment_history,
            # excluded (because it's history for another segment):
            {profile_id: other_profile, segment_id: other_segment, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :entry, group_id: 1},
            {profile_id: other_profile, segment_id: other_segment, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :entry, group_id: 2},
            {profile_id: other_profile, segment_id: other_segment, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :exit, group_id: 3},

            # excluded (because the range does not fully overlap):
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_350_000_000, end_timestamp: 1_450_000_000, event: :exit, group_id: 1},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_450_000_000, end_timestamp: 1_550_000_000, event: :entry, group_id: 2},

            # included (single events)
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_400_000_000, end_timestamp: 1_500_000_000, event: :entry, group_id: 10},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_401_000_000, end_timestamp: 1_500_000_000, event: :exit, group_id: 20},

            # included (two events):
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_402_000_000, end_timestamp: 1_403_000_000, event: :entry, group_id: 30},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_403_000_000, end_timestamp: 1_404_000_000, event: :exit, group_id: 30},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_405_000_000, end_timestamp: 1_406_000_000, event: :exit, group_id: 40},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_406_000_000, end_timestamp: 1_407_000_000, event: :entry, group_id: 40},

            # included (three events):
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_407_000_000, end_timestamp: 1_408_000_000, event: :entry, group_id: 50},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_408_000_000, end_timestamp: 1_409_000_000, event: :exit, group_id: 50},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_409_000_000, end_timestamp: 1_410_000_000, event: :entry, group_id: 50},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_410_000_000, end_timestamp: 1_411_000_000, event: :exit, group_id: 60},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_411_000_000, end_timestamp: 1_412_000_000, event: :entry, group_id: 60},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_412_000_000, end_timestamp: 1_413_000_000, event: :exit, group_id: 60},

            # included (four events):
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_413_000_000, end_timestamp: 1_414_000_000, event: :entry, group_id: 70},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_414_000_000, end_timestamp: 1_415_000_000, event: :exit, group_id: 70},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_415_000_000, end_timestamp: 1_416_000_000, event: :entry, group_id: 70},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_416_000_000, end_timestamp: 1_417_000_000, event: :exit, group_id: 70},

            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_417_000_000, end_timestamp: 1_418_000_000, event: :exit, group_id: 80},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_418_000_000, end_timestamp: 1_419_000_000, event: :entry, group_id: 80},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_419_000_000, end_timestamp: 1_420_000_000, event: :exit, group_id: 80},
            {profile_id: profile.id, segment_id: segment_id, start_timestamp: 1_420_000_000, end_timestamp: 1_421_000_000, event: :entry, group_id: 80},
          )
        end

        context 'when asking for raw history' do
          it 'is history for the segment' do
            expect(subject).to eq [
              {event: :entry, id: 10},
              {event: :exit,  id: 20},
              {event: :entry, id: 30},
              {event: :exit,  id: 30},
              {event: :exit,  id: 40},
              {event: :entry, id: 40},
              {event: :entry, id: 50},
              {event: :exit,  id: 50},
              {event: :entry, id: 50},
              {event: :exit,  id: 60},
              {event: :entry, id: 60},
              {event: :exit,  id: 60},
              {event: :entry, id: 70},
              {event: :exit,  id: 70},
              {event: :entry, id: 70},
              {event: :exit,  id: 70},
              {event: :exit,  id: 80},
              {event: :entry, id: 80},
              {event: :exit,  id: 80},
              {event: :entry, id: 80}
            ]
          end

          context 'when using leeway' do
            let(:leeway) { 50_000_000 }

            it 'includes additional events' do
              expect(subject).to include(event: :exit, id: 1)
              expect(subject).to include(event: :entry, id: 2)
            end
          end
        end

        context 'when asking for coalesced history' do
          let(:coalesce) { true }

          # note: group 30, 40, 70 and 80 had events that cancelled each other out

          it 'is coalesced history for the segment' do
            expect(subject).to eq [
              {event: :entry, id: 10},
              {event: :exit,  id: 20},
              {event: :entry, id: 50},
              {event: :exit,  id: 60}
            ]
          end
        end
      end
    end

    context 'when the scope is invalid' do
      let(:scope) { :oops }

      it 'is an error' do
        expect { subject }.to raise_error(ArgumentError)
      end
    end
  end
end
