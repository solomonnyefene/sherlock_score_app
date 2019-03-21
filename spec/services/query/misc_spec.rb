require 'rails_helper'

RSpec.describe Query::Misc do
  let(:profile) { fixtures.profile(1) }

  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe 'legacy accessors' do
    let(:page_view) { fixtures.event(:page_view) }
    let(:signed_up) { fixtures.event(:signed_up) }
    let(:ran_report) { fixtures.event(:ran_report) }

    let(:some_other_profile) { 2 }

    describe '#has_data?' do
      subject { factory.misc.has_data? }

      context 'when there is no data' do
        it 'is false' do
          expect(subject).to be false
        end
      end

      context 'when there are users' do
        before { fixtures.user('foo') }

        it 'is true' do
          expect(subject).to be true
        end
      end

      context 'when there are groups' do
        before { fixtures.group('foo') }

        it 'is true' do
          expect(subject).to be true
        end
      end
    end

    describe '#blacklist_user' do
      subject { connection.query('SELECT user_id FROM user_blacklist WHERE user_id = ?', user.id).any? }

      let!(:user) { fixtures.user('1234') }

      context 'when the user is not already blacklisted' do
        before { factory.misc.blacklist_user(user.id) }

        it 'blacklists the user' do
          expect(subject).to be true
        end
      end

      context 'when the user is already blacklisted' do
        before do
          user.blacklist
          factory.misc.blacklist_user(user.id)
        end

        it 'is a noop' do
          expect(subject).to be true
        end
      end
    end

    describe '#whitelist_user' do
      subject { connection.query('SELECT user_id FROM user_blacklist WHERE user_id = ?', user.id).any? }

      let!(:user) { fixtures.user('1234') }

      context 'when the user is not already blacklisted' do
        before { factory.misc.whitelist_user(user.id) }

        it 'is a noop' do
          expect(subject).to be false
        end
      end

      context 'when the user is already blacklisted' do
        before do
          user.blacklist
          factory.misc.whitelist_user(user.id)
        end

        it 'whitelists the user' do
          expect(subject).to be false
        end
      end
    end

    describe '#blacklist_group' do
      subject { connection.query('SELECT group_id FROM group_blacklist WHERE group_id = ?', group.id).any? }

      let!(:group) { fixtures.group('1234') }

      context 'when the group is not already blacklisted' do
        before { factory.misc.blacklist_group(group.id) }

        it 'blacklists the group' do
          expect(subject).to be true
        end
      end

      context 'when the group is already blacklisted' do
        before do
          group.blacklist
          factory.misc.blacklist_group(group.id)
        end

        it 'is a noop' do
          expect(subject).to be true
        end
      end
    end

    describe '#whitelist_group' do
      subject { connection.query('SELECT group_id FROM group_blacklist WHERE group_id = ?', group.id).any? }

      let!(:group) { fixtures.group('1234') }

      context 'when the group is not already blacklisted' do
        before { factory.misc.whitelist_group(group.id) }

        it 'is a noop' do
          expect(subject).to be false
        end
      end

      context 'when the group is already blacklisted' do
        before do
          group.blacklist
          factory.misc.whitelist_group(group.id)
        end

        it 'whitelists the group' do
          expect(subject).to be false
        end
      end
    end

    describe '#count_all_users_within_lookback' do
      let(:lookback) { 7 }

      subject { factory.misc.count_all_users_within_lookback(lookback: lookback) }

      context 'when there are no users' do
        it 'is zero' do
          expect(subject).to eq 0
        end
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('1234').profiles(profile) }
        let!(:user2) { fixtures.user('5678').profiles(profile) }

        context 'when the users have done no events' do
          it 'is zero' do
            expect(subject).to eq 0
          end
        end

        context 'when the users have done events' do
          before do
            user1.events_by_day(
              pageview: [
                          0,  # events from today aren't currently counted
                          -1,
                          -8, # not counted - outside the lookback
                        ],
              signed_up: [-1, -2]
            )

            user2.events_by_day(pageview: [0, -30])
          end

          context 'when the lookback is seven days' do
            it 'is the expected count' do
              expect(subject).to eq 1
            end
          end

          context 'when the lookback is thirty days' do
            let(:lookback) { 30 }

            it 'is the expected count' do
              expect(subject).to eq 2
            end
          end
        end
      end
    end

    describe '#score_over_time_for_user' do
      subject { factory.misc.score_over_time_for_user(profile.id, user.id).map(&:symbolize_keys) }

      context 'when the user does not exist' do
        let(:user) { double(:user, id: 23) }

        it_behaves_like :no_results
      end

      context 'when the user exists' do
        let(:user) { fixtures.user('1234') }

        context 'when the users is inactive' do
          it_behaves_like :no_results
        end

        context 'when the user is active' do
          before do
            user.calculations_over_time(profile,
              {days_ago: 0, raw_score: 1200, score: 0.1}, # today's data is not included
              {days_ago: -1, raw_score: 1000, score: 0.125 },
              {days_ago: -2, raw_score: 2000, score: 0.25 },
              {days_ago: -3, raw_score: 0, score: 0 },
            )
          end

          let(:expected_results) do
            [
              {
                days_ago: 0,
                score: 0.125
              },
              {
                days_ago: 1,
                score: 0.25
              },
              {
                days_ago: 2,
                score: 0.0
              }
            ]
          end

          it 'is the score over time' do
            expect(subject).to eq expected_results
          end

          context 'when a user is blacklisted' do
            before { user.blacklist }

            it 'is included in the results' do
              expect(subject).to eq expected_results
            end
          end

          context 'when the user belongs to a blacklisted group' do
            before { fixtures.group('1111').users(user).blacklist }

            it 'is included in results' do
              expect(subject).to eq expected_results
            end
          end
        end
      end
    end

    describe '#score_over_time_for_account' do
      subject { factory.misc.score_over_time_for_account(profile.id, group.id).map(&:symbolize_keys) }

      context 'when the group does not exist' do
        let(:group) { double(:group, id: 23) }

        it_behaves_like :no_results
      end

      context 'when the group exists' do
        let!(:group) { fixtures.group('1234') }

        context 'when the group has no users' do
          it_behaves_like :no_results
        end

        context 'when the group has users' do
          let!(:user1) { fixtures.user('foo').group(group) }
          let!(:user2) { fixtures.user('bar').group(group) }
          let!(:user3) { fixtures.user('baz').group(group) }

          context 'when the users are active' do
            before do
              group.calculations_over_time(profile,
                {days_ago: -1, score: 0.375 },
                {days_ago: -2, score: 0 },
                {days_ago: -3, score: 0.125 },
              )
            end

            it 'is the account score over time' do
              expect(subject).to eq [
                {
                  days_ago: 0, # FIXME: days ago are shifted by one currently
                  score: 0.375,
                },
                {
                  days_ago: 1,
                  score: 0.0,
                },
                {
                  days_ago: 2,
                  score: 0.125,
                }
              ]
            end

            context 'when the group is blacklisted' do
              before { group.blacklist }

              it 'is included in results' do
                expect(subject).to eq [
                  {
                    days_ago: 0,
                    score: 0.375,
                  },
                  {
                    days_ago: 1,
                    score: 0.0,
                  },
                  {
                    days_ago: 2,
                    score: 0.125,
                  }
                ]
              end
            end
          end
        end
      end
    end

    describe '#score_over_time' do
      subject { factory.misc.score_over_time(profile.id).map(&:symbolize_keys) }

      let!(:user1) { fixtures.user('foo') }
      let!(:user2) { fixtures.user('bar') }
      let!(:user3) { fixtures.user('baz') }

      let!(:group1) { fixtures.group('acme') }
      let!(:group2) { fixtures.group('xyz') }

      context 'when the users are inactive' do
        it_behaves_like :no_results
      end

      context 'when the users are active' do
        before do
          user1.calculations_over_time(profile,
            {days_ago: 0, raw_score: 1200, score: 0.1}, # today's data is not included
            {days_ago: -1, raw_score: 1000, score: 0.125 },
            {days_ago: -2, raw_score: 2000, score: 0.25 },
            {days_ago: -3, raw_score: 0, score: 0 },
          )

          user2.calculations_over_time(profile,
            {days_ago: -1, raw_score: 3000, score: 0.375 },
            {days_ago: -2, raw_score: 0, score: 0 },
            {days_ago: -3, raw_score: 1000, score: 0.125 },
          )

          group1.users(user1, user2)
        end

        it 'is the score over time' do
          expect(subject).to eq [
            {
              days_ago: 0,      # FIXME: days ago are shifted by one currently
              avg_score: 0.25,  # (0.125 + 0.375) / 2 -- user3 is omitted
              total_score: 4000,
              active_users: 2,
              active_groups: 1
            },
            {
              days_ago: 1,
              avg_score: 0.125,
              total_score: 2000,
              active_users: 1,
              active_groups: 1
            },
            {
              days_ago: 2,
              avg_score: 0.0625,
              total_score: 1000,
              active_users: 1,
              active_groups: 1
            }
          ]
        end

        context 'when a user is blacklisted' do
          before { user1.blacklist }

          it 'is omitted from the results' do
            expect(subject).to eq [
              {
                days_ago: 0,
                avg_score: 0.375,
                total_score: 3000,
                active_users: 1,
                active_groups: 1
              },
              {
                days_ago: 1,
                avg_score: 0.0,
                total_score: 0,
                active_users: 0,
                active_groups: 0
              },
              {
                days_ago: 2,
                avg_score: 0.125,
                total_score: 1000,
                active_users: 1,
                active_groups: 1
              }
            ]
          end
        end

        context 'when a group is blacklisted' do
          before { group1.blacklist }

          it 'is omitted from the results' do
            expect(subject).to be_empty
          end
        end
      end
    end

    describe '#over_time_for_event' do
      subject { factory.misc.over_time_for_event(event_id: event.id, profile_id: profile.id).map(&:symbolize_keys) }

      context 'when the event does not exist' do
        let(:event) { double(:event, id: 1) }

        it_behaves_like :no_results
      end

      context 'when the event exists' do
        let(:event) { fixtures.event(:page_view) }

        context 'when there are no users' do
          it_behaves_like :no_results
        end

        context 'when there are active users' do
          let!(:user1) do
            fixtures
              .user('123')
              .events_by_day(page_view: [0, -1, -2, -3, -4, -5, -6, -7, -8])
          end

          let!(:user2) do
            fixtures
              .user('456')
              .events_by_day(page_view: -8)
          end

          let!(:user3) do
            fixtures
              .user('789')
              .events_by_day(page_view: 0)
          end

          let!(:user4) do
            fixtures
              .user('000')
              .events_by_day(page_view: [0, -1, -7, -8, -30])
          end

          context 'when the users are not part of the profile' do
            it_behaves_like :no_results
          end

          context 'when some users are part of the profile' do
            before do
              user1.profiles(profile)
              user2.profiles(profile)
              user3.profiles(profile)
            end

            it 'is a summary of users and event counts by week' do
              expect(subject).to eq [
                {weeks_ago: 1, person_count: 2, event_count: 2},
                {weeks_ago: 0, person_count: 1, event_count: 7}
              ]
            end
          end
        end
      end
    end

    describe '#segment_account_info' do
      subject { factory.misc.segment_account_info(profile.id) }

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
      subject { factory.misc.segment_user_info(profile.id) }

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

    describe '#segment_history' do
      let(:segment_id) { 23 }
      let(:start_timestamp) { 1_400_000_000 }
      let(:end_timestamp) { 1_500_000_000 }
      let(:coalesce) { false }
      let(:leeway) { 0 }

      let(:other_profile) { profile.id + 1 }
      let(:other_segment) { segment_id + 1 }

      subject do
        factory.misc.segment_history(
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

    describe '#alert_history' do
      let(:alert_id) { 23 }
      let(:start_timestamp) { 1_400_000_000 }
      let(:end_timestamp) { 1_500_000_000 }
      let(:coalesce) { false }
      let(:leeway) { 0 }

      let(:other_alert) { alert_id + 1 }

      subject do
        factory.misc.alert_history(
          alert_id: alert_id,
          start_timestamp: start_timestamp,
          end_timestamp: end_timestamp,
          coalesce: coalesce,
          leeway: leeway
        )
      end

      context 'when there is no history' do
        it_behaves_like :no_results
      end

      context 'when there is history' do
        before do
          fixtures.insert(:alert_history,
            # excluded (because it's history for another alert):
            {alert_id: other_alert, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :entry, subject_id: 1},
            {alert_id: other_alert, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :entry, subject_id: 2},
            {alert_id: other_alert, start_timestamp: 1_450_000_000, end_timestamp: 1_460_000_000, event: :exit, subject_id: 3},

            # excluded (because the range does not fully overlap):
            {alert_id: alert_id, start_timestamp: 1_350_000_000, end_timestamp: 1_450_000_000, event: :exit, subject_id: 1},
            {alert_id: alert_id, start_timestamp: 1_450_000_000, end_timestamp: 1_550_000_000, event: :entry, subject_id: 2},

            # included (single events)
            {alert_id: alert_id, start_timestamp: 1_400_000_000, end_timestamp: 1_500_000_000, event: :entry, subject_id: 10},
            {alert_id: alert_id, start_timestamp: 1_401_000_000, end_timestamp: 1_500_000_000, event: :exit, subject_id: 20},

            # included (two events):
            {alert_id: alert_id, start_timestamp: 1_402_000_000, end_timestamp: 1_403_000_000, event: :entry, subject_id: 30},
            {alert_id: alert_id, start_timestamp: 1_403_000_000, end_timestamp: 1_404_000_000, event: :exit, subject_id: 30},
            {alert_id: alert_id, start_timestamp: 1_405_000_000, end_timestamp: 1_406_000_000, event: :exit, subject_id: 40},
            {alert_id: alert_id, start_timestamp: 1_406_000_000, end_timestamp: 1_407_000_000, event: :entry, subject_id: 40},

            # included (three events):
            {alert_id: alert_id, start_timestamp: 1_407_000_000, end_timestamp: 1_408_000_000, event: :entry, subject_id: 50},
            {alert_id: alert_id, start_timestamp: 1_408_000_000, end_timestamp: 1_409_000_000, event: :exit, subject_id: 50},
            {alert_id: alert_id, start_timestamp: 1_409_000_000, end_timestamp: 1_410_000_000, event: :entry, subject_id: 50},
            {alert_id: alert_id, start_timestamp: 1_410_000_000, end_timestamp: 1_411_000_000, event: :exit, subject_id: 60},
            {alert_id: alert_id, start_timestamp: 1_411_000_000, end_timestamp: 1_412_000_000, event: :entry, subject_id: 60},
            {alert_id: alert_id, start_timestamp: 1_412_000_000, end_timestamp: 1_413_000_000, event: :exit, subject_id: 60},

            # included (four events):
            {alert_id: alert_id, start_timestamp: 1_413_000_000, end_timestamp: 1_414_000_000, event: :entry, subject_id: 70},
            {alert_id: alert_id, start_timestamp: 1_414_000_000, end_timestamp: 1_415_000_000, event: :exit, subject_id: 70},
            {alert_id: alert_id, start_timestamp: 1_415_000_000, end_timestamp: 1_416_000_000, event: :entry, subject_id: 70},
            {alert_id: alert_id, start_timestamp: 1_416_000_000, end_timestamp: 1_417_000_000, event: :exit, subject_id: 70},

            {alert_id: alert_id, start_timestamp: 1_417_000_000, end_timestamp: 1_418_000_000, event: :exit, subject_id: 80},
            {alert_id: alert_id, start_timestamp: 1_418_000_000, end_timestamp: 1_419_000_000, event: :entry, subject_id: 80},
            {alert_id: alert_id, start_timestamp: 1_419_000_000, end_timestamp: 1_420_000_000, event: :exit, subject_id: 80},
            {alert_id: alert_id, start_timestamp: 1_420_000_000, end_timestamp: 1_421_000_000, event: :entry, subject_id: 80},
          )
        end

        context 'when asking for raw history' do
          it 'is history for the alert' do
            expect(subject).to eq [
              {event: :entry, subject_id: 10},
              {event: :exit,  subject_id: 20},
              {event: :entry, subject_id: 30},
              {event: :exit,  subject_id: 30},
              {event: :exit,  subject_id: 40},
              {event: :entry, subject_id: 40},
              {event: :entry, subject_id: 50},
              {event: :exit,  subject_id: 50},
              {event: :entry, subject_id: 50},
              {event: :exit,  subject_id: 60},
              {event: :entry, subject_id: 60},
              {event: :exit,  subject_id: 60},
              {event: :entry, subject_id: 70},
              {event: :exit,  subject_id: 70},
              {event: :entry, subject_id: 70},
              {event: :exit,  subject_id: 70},
              {event: :exit,  subject_id: 80},
              {event: :entry, subject_id: 80},
              {event: :exit,  subject_id: 80},
              {event: :entry, subject_id: 80}
            ]
          end
        end

        context 'when asking for coalesced history' do
          let(:coalesce) { true }

          # note: user 30, 40, 70 and 80 had events that cancelled each other out

          it 'is coalesced history for the alert' do
            expect(subject).to eq [
              {event: :entry, subject_id: 10},
              {event: :exit,  subject_id: 20},
              {event: :entry, subject_id: 50},
              {event: :exit,  subject_id: 60}
            ]
          end
        end
      end
    end
  end
end
