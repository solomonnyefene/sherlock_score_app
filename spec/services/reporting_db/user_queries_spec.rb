require 'rails_helper'

RSpec.describe ReportingDB::UserQueries do
  let(:profile) { fixtures.profile(1) }

  describe '#users' do
    let(:options) { {} }

    subject { db.users(profile_id: profile.id, **options).map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('123', id = 1) }
      let!(:user2) { fixtures.user('456', id = 2) }
      let!(:user3) { fixtures.user('789', id = 3) }

      context 'when the users are not in the scoring profile' do
        it_behaves_like :no_results
      end

      context 'when the users are part of the scoring profile' do
        before do
          user1.profiles(profile)
          user2.profiles(profile)
          user3.profiles(profile)
        end

        context 'when the users are inactive' do
          it 'is a list of users' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '123',
                email: nil,
                name: nil,
                display_name: '123',
                score: nil,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: nil,
                first_seen: nil,
                last_seen: nil
              },
              {
                id: 2,
                tracking_id: '456',
                email: nil,
                name: nil,
                display_name: '456',
                score: nil,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: nil,
                first_seen: nil,
                last_seen: nil
              },
              {
                id: 3,
                tracking_id: '789',
                email: nil,
                name: nil,
                display_name: '789',
                score: nil,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: nil,
                first_seen: nil,
                last_seen: nil
              }
            ]
          end

          context 'when including active users only' do
            let(:options) { {active_users: true} }

            it_behaves_like :no_results
          end
        end

        context 'when the users are active' do
          before do
            user1
              .traits(created_at: '2018-12-29T00:12:58Z', email: 'foo@acme.com')
              .events_by_day(page_view: -3, logged_out: -1)
              .score(profile.id, raw_score: 1200, score: 0.125, score_yesterday: 0.25, score_last_period: 0.125, score_change: -0.125)

            user2
              .traits(email: 'bar@acme.com', name: 'Bar')
              .events_by_day(page_view: -1, logged_out: 0)
              .score(profile.id, raw_score: 1000, score: 0.5, score_yesterday: 0.375, score_last_period: 0, score_change: 0.125)

            fixtures.profile(profile).weights(page_view: 10)
          end

          let(:user1_row) do
            {
              id: 1,
              tracking_id: '123',
              email: 'foo@acme.com',
              name: nil,
              display_name: 'foo@acme.com',
              score: 0.125,
              score_yesterday: 0.25,
              score_last_period: 0.125,
              score_change: -0.125,
              first_seen: 1546042378000,
              last_seen: Time.now.utc.to_date - 3.days
            }
          end

          let(:user2_row) do
            {
              id: 2,
              tracking_id: '456',
              email: 'bar@acme.com',
              name: 'Bar',
              display_name: 'Bar',
              score: 0.5,
              score_yesterday: 0.375,
              score_last_period: 0.0,
              score_change: 0.125,
              first_seen: nil,
              last_seen: Time.now.utc.to_date - 1.day
            }
          end

          let(:user3_row) do
            {
              id: 3,
              tracking_id: '789',
              email: nil,
              name: nil,
              display_name: '789',
              score: nil,
              score_yesterday: nil,
              score_last_period: nil,
              score_change: nil,
              first_seen: nil,
              last_seen: nil
            }
          end

          it 'is a list of users' do
            expect(subject).to eq [user2_row, user1_row, user3_row]
          end

          context 'when asking for a subset of users' do
            context 'when asking for one user' do
              let(:options) { {user_id: 1} }

              it 'is a subset of results' do
                expect(subject).to eq [user1_row]
              end
            end

            context 'when asking for multiple users' do
              let(:options) { {user_id: [1, 2]} }

              it 'is a subset of results' do
                expect(subject).to eq [user2_row, user1_row]
              end

              context 'when a user is blacklisted' do
                before { user1.blacklist }

                it 'they are included in results' do
                  expect(subject).to eq [user2_row, user1_row]
                end
              end

              context 'when a user is part of a blacklisted group' do
                before { fixtures.group('acme').users(user1).blacklist }

                it 'they are included in results' do
                  expect(subject).to eq [user2_row, user1_row]
                end
              end
            end
          end

          context 'when limiting results' do
            let(:limit) { 2 }

            let(:options) { {limit: limit, offset: offset} }

            context 'when starting at zero' do
              let(:offset) { 0 }

              it 'is a subset of results' do
                expect(subject).to eq [user2_row, user1_row]
              end
            end

            context 'when starting at one' do
              let(:offset) { 1 }

              it 'is a subset of results' do
                expect(subject).to eq [user1_row, user3_row]
              end
            end
          end

          context 'when a user is blacklisted' do
            before { user2.blacklist }

            it 'is omitted from results' do
              expect(subject).to eq [user1_row, user3_row]
            end
          end

          context 'when a user is part of a blacklisted group' do
            before { fixtures.group('foobar').users(user2).blacklist }

            it 'is omitted from results' do
              expect(subject).to eq [user1_row, user3_row]
            end
          end

          context 'when including active users only' do
            let(:options) { {active_users: true} }

            it 'is a list of active users' do
              expect(subject).to eq [user2_row, user1_row]
            end
          end

          context 'when including users from a group' do
            let(:group) { fixtures.group('foobar').users(user1, user3) }

            let(:options) { {group_id: group.id} }

            it 'is a list of users in the group' do
              expect(subject).to eq [user1_row, user3_row]
            end
          end

          context 'when including users from a segment' do
            let(:segment_id) { 23 }

            before do
              user1.segment(profile, segment_id)
              user3.segment(profile, segment_id)
            end

            let(:options) { {segment_id: segment_id} }

            it 'is a list of users in the segment' do
              expect(subject).to eq [user1_row, user3_row]
            end
          end

          context 'when sorting by a different column' do
            let(:options) { {by: by, order: order} }

            context 'when sorting by ID' do
              let(:by) { 'id' }

              context 'when sorting in asscending order' do
                let(:order) { 'ASC' }

                it 'is a list of users in the correct sorted order' do
                  expect(subject).to eq [user1_row, user2_row, user3_row]
                end
              end

              context 'when sorting in descending order' do
                let(:order) { 'DESC' }

                it 'is a list of users in the correct sorted order' do
                  expect(subject).to eq [user3_row, user2_row, user1_row]
                end
              end
            end

            context 'when sorting by email' do
              let(:by) { 'email' }

              context 'when sorting in ascending order' do
                let(:order) { 'ASC' }

                it 'is a list of users in the correct sorted order' do
                  # note: nulls come first in this case
                  expect(subject).to eq [user3_row, user2_row, user1_row]
                end
              end

              context 'when sorting in descending order' do
                let(:order) { 'DESC' }

                it 'is a list of users in the correct sorted order' do
                  expect(subject).to eq [user1_row, user2_row, user3_row]
                end
              end
            end
          end
        end
      end
    end
  end

  describe '#user_search' do
    let(:query) { '' }
    let(:limit) { 10 }

    subject { db.user_search(query, profile.id, limit: limit).map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('123', id = 1).traits(email: 'foo@acme.com', name: 'Foo') }
      let!(:user2) { fixtures.user('456', id = 2).traits(email: 'bar@acme.com') }
      let!(:user3) { fixtures.user('789', id = 3).traits(name: 'Qux') }

      context 'when the users are not part of the scoring profile' do
        it 'is a list of users' do
          expect(subject).to eq [
            {
              id: 1,
              tracking_id: '123',
              email: 'foo@acme.com',
              name: 'Foo',
              score: nil,
              score_change: nil
            },
            {
              id: 2,
              tracking_id: '456',
              email: 'bar@acme.com',
              name: nil,
              score: nil,
              score_change: nil
            },
            {
              id: 3,
              tracking_id: '789',
              email: nil,
              name: 'Qux',
              score: nil,
              score_change: nil
            }
          ]
        end
      end

      context 'when the users are part of a scoring profile and active' do
        before do
          user1.profiles(profile).score(profile, score: 0.25, score_change: 0.25)
          user2.profiles(profile).score(profile, score: 0.5, score_change: 0.125)
        end

        let(:user1_row) do
          {
            id: 1,
            tracking_id: '123',
            email: 'foo@acme.com',
            name: 'Foo',
            score: 0.25,
            score_change: 0.25
          }
        end

        let(:user2_row) do
          {
            id: 2,
            tracking_id: '456',
            email: 'bar@acme.com',
            name: nil,
            score: 0.5,
            score_change: 0.125
          }
        end

        let(:user3_row) do
          {
            id: 3,
            tracking_id: '789',
            email: nil,
            name: 'Qux',
            score: nil,
            score_change: nil
          }
        end

        it 'is a list of users, sorted by score' do
          expect(subject).to eq [user2_row, user1_row, user3_row]
        end

        context 'when a user is blacklisted' do
          before { user1.blacklist }

          it 'is included in results' do
            expect(subject).to eq [user2_row, user1_row, user3_row]
          end
        end

        context 'when a user is part of a blacklisted group' do
          before { fixtures.group('foobar').users(user1).blacklist }

          it 'is included in results' do
            expect(subject).to eq [user2_row, user1_row, user3_row]
          end
        end

        context 'when limiting results' do
          let(:limit) { 2 }

          it 'is a limited list of users' do
            expect(subject).to eq [user2_row, user1_row]
          end
        end

        context 'when searching by email' do
          let(:query) { 'acme.com' }

          it 'is a list of users that match the query' do
            expect(subject).to eq [user2_row, user1_row]
          end

          context 'when the email does not exist' do
            let(:query) { 'xyz@xyz.com' }

            it_behaves_like :no_results
          end
        end

        context 'when searching by name' do
          let(:query) { 'foo' }

          it 'is a list of users that match the query' do
            expect(subject).to eq [user1_row]
          end

          context 'when the name does not exist' do
            let(:query) { 'Chris' }

            it_behaves_like :no_results
          end
        end

        context 'when searching by tracking ID' do
          let(:query) { '123' }

          it 'is a list of users that match the query' do
            expect(subject).to eq [user1_row]
          end

          context 'when the tracking ID does not exist' do
            let(:query) { '99999' }

            it_behaves_like :no_results
          end
        end
      end
    end
  end

  describe '#user_adoption_rate' do
    let(:lookback) { 7 }

    subject { db.user_adoption_rate(profile.id, user.id, lookback)&.symbolize_keys }

    context 'when the user does not exist' do
      let(:user) { double(:user, id: 1) }

      it 'is a set of zero counts' do
        expect(subject).to eq(
          scoring_profile_events: 0,
          overall_scored_events: 0,
          recently_scored_events: 0
        )
      end

      context 'when the user exists and is active' do
        let(:user) { fixtures.user('123').profiles(profile) }

        before do
          user.events_by_day(
            page_view: [-1, -3, -8],
            signed_up: [0],
            ran_report: [-8],
          ).events_all_time(
            page_view: 3,
            signed_up: 1,
            ran_report: 1
          )
        end

        context 'when the events are not scored events' do
          it 'is a set of zero counts' do
            expect(subject).to eq(
              scoring_profile_events: 0,
              overall_scored_events: 0,
              recently_scored_events: 0
            )
          end
        end

        context 'when the events are scored events' do
          before do
            profile.weights(page_view: 1, signed_up: 10, ran_report: 100, setup_integration: 1000)
          end

          context 'when lookback is one week' do
            it 'is a set of counts' do
              expect(subject).to eq(
                scoring_profile_events: 4,
                overall_scored_events: 3,
                recently_scored_events: 2 # page_view + signed_up
              )
            end
          end

          context 'when lookback is 30 days' do
            let(:lookback) { 30 }

            it 'is a set of counts' do
              expect(subject).to eq(
                scoring_profile_events: 4,
                overall_scored_events: 3,
                recently_scored_events: 3 # page_view + signed_up + ran_report
              )
            end
          end

          context 'when lookback is today only' do
            let(:lookback) { 0 }

            it 'is a set of counts' do
              expect(subject).to eq(
                scoring_profile_events: 4,
                overall_scored_events: 3,
                recently_scored_events: 1 # signed_up
              )
            end

            context 'when the user is blacklisted' do
              before { user.blacklist }

              it 'is included in results' do
                expect(subject).to eq(
                  scoring_profile_events: 4,
                  overall_scored_events: 3,
                  recently_scored_events: 1
                )
              end
            end

            context 'when the user is part of a blacklisted group' do
              before { fixtures.group('acme').users(user).blacklist }

              it 'is included in results' do
                expect(subject).to eq(
                  scoring_profile_events: 4,
                  overall_scored_events: 3,
                  recently_scored_events: 1
                )
              end
            end
          end
        end
      end
    end
  end

  describe '#user_stats' do
    let(:lookback) { 7 }
    let(:options) { {} }

    subject { db.user_stats(profile.id, lookback, **options).symbolize_keys }

    let(:empty_stats) do
      {
        active_users: 0,
        active_users_yesterday: 0,
        avg_score: 0.0,
        avg_score_yesterday: 0.0,
        avg_unique_events: 0.0,
        avg_overall_adoption_rate: 0.0,
        avg_adoption_rate: 0.0
      }
    end

    context 'when there are no users' do
      it 'is an empty set of stats' do
        expect(subject).to eq empty_stats
      end
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('123') }
      let!(:user2) { fixtures.user('456') }
      let!(:user3) { fixtures.user('789') }
      let!(:user4) { fixtures.user('000') }

      context 'when the users are inactive' do
        it 'is an empty set of stats' do
          expect(subject).to eq empty_stats
        end
      end

      context 'when the users are active' do
        before do
          user1
            .events_by_day(page_view: [-1, -3, -8], signed_up: 0)
            .events_all_time(page_view: 3, signed_up: 1, ran_report: 10)
            .score(profile, score: 1.0, score_yesterday: 0.0)

          user2
            .events_by_day(ran_report: -8)
            .events_all_time(ran_report: 1)
            .score(profile, score: 0.0, score_yesterday: 0.25)

          user3
            .events_by_day(page_view: 0)
            .events_all_time(page_view: 1)
            .score(profile, score: 0.5, score_yesterday: 0.0)

          user4
            .events_by_day(page_view: [0, -1, -30])
            .events_all_time(page_view: 3)
        end

        context 'when the users are not part of the profile' do
          it 'is an empty set of stats' do
            expect(subject).to eq empty_stats
          end
        end

        context 'when users are part of the profile' do
          before do
            user1.profiles(profile)
            user2.profiles(profile)
            user3.profiles(profile)
            # user4 is not part of the profile
          end

          context 'when there are no scored events' do
            it 'is user stats' do
              expect(subject).to eq(
                active_users: 2,
                active_users_yesterday: 1,
                avg_score: 0.75,
                avg_score_yesterday: 0.25,
                avg_unique_events: 0.0,
                avg_overall_adoption_rate: 0.0,
                avg_adoption_rate: 0.0
              )
            end
          end

          context 'when there are scored events' do
            before do
              profile.weights(page_view: 1, signed_up: 10, ran_report: 100, setup_integration: 1000)
            end

            it 'is user stats' do
              expect(subject).to eq(
                active_users: 2,
                active_users_yesterday: 1,
                avg_score: 0.75,
                avg_score_yesterday: 0.25,
                avg_unique_events: 2.0,
                avg_overall_adoption_rate: 0.5,
                avg_adoption_rate: 0.375
              )
            end

            context 'when only considering active users' do
              let(:options) { {active_users: true} }

              it 'is active user stats' do
                expect(subject).to eq(
                  active_users: 2,
                  active_users_yesterday: 0, # user2 is excluded
                  avg_score: 0.75,
                  avg_score_yesterday: 0.0,
                  avg_unique_events: 2.0,
                  avg_overall_adoption_rate: 0.5,
                  avg_adoption_rate: 0.375
                )
              end
            end

            context 'when only considering users from a segment' do
              let(:options) { {segment_id: 23} }

              before do
                user1.segment(profile, 23)
                user3.segment(profile, 23)
              end

              it 'is is stats for users in the segment' do
                expect(subject).to eq(
                  active_users: 2,
                  active_users_yesterday: 0, # user2 is excluded
                  avg_score: 0.75,
                  avg_score_yesterday: 0.0,
                  avg_unique_events: 2.0,
                  avg_overall_adoption_rate: 0.5,
                  avg_adoption_rate: 0.375
                )
              end
            end

            context 'when a user is blacklisted' do
              before { user2.blacklist }

              it 'is omitted from the stats' do
                expect(subject).to eq(
                  active_users: 2,
                  active_users_yesterday: 0,
                  avg_score: 0.75,
                  avg_score_yesterday: 0.0,
                  avg_unique_events: 2.0,
                  avg_overall_adoption_rate: 0.5,
                  avg_adoption_rate: 0.375
                )
              end
            end

            context 'when a user is part of a blacklisted group' do
              before { fixtures.group('acme').users(user2).blacklist }

              it 'is omitted from the stats' do
                expect(subject).to eq(
                  active_users: 2,
                  active_users_yesterday: 0,
                  avg_score: 0.75,
                  avg_score_yesterday: 0.0,
                  avg_unique_events: 2.0,
                  avg_overall_adoption_rate: 0.5,
                  avg_adoption_rate: 0.375
                )
              end
            end
          end
        end
      end
    end
  end

  describe '#count_users' do
    let(:options) { {} }

    subject { db.count_users(profile_id: profile.id, **options) }

    context 'when there are no users' do
      it 'is zero' do
        expect(subject).to eq 0
      end
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('123', id = 1) }
      let!(:user2) { fixtures.user('456', id = 2) }
      let!(:user3) { fixtures.user('789', id = 3) }

      context 'when the users are not in the scoring profile' do
        it 'is zero' do
          expect(subject).to eq 0
        end
      end

      context 'when the users are part of the scoring profile' do
        before do
          user1.profiles(profile)
          user2.profiles(profile)
          user3.profiles(profile)
        end

        context 'when the users are inactive' do
          it 'is the number of users' do
            expect(subject).to eq 3
          end

          context 'when including active users only' do
            let(:options) { {active_users: true} }

            it 'is zero' do
              expect(subject).to eq 0
            end
          end
        end

        context 'when some users are active' do
          before do
            user1.score(profile.id, raw_score: 1200, score: 0.125, score_yesterday: 0.25, score_last_period: 0.125, score_change: -0.125)
            user2.score(profile.id, raw_score: 1000, score: 0.5, score_yesterday: 0.375, score_last_period: 0, score_change: 0.125)
          end

          it 'is the number of users' do
            expect(subject).to eq 3
          end

          context 'when a user is blacklisted' do
            before { user2.blacklist }

            it 'is omitted from results' do
              expect(subject).to eq 2
            end
          end

          context 'when a user is part of a blacklisted group' do
            before { fixtures.group('foobar').users(user2).blacklist }

            it 'is omitted from results' do
              expect(subject).to eq 2
            end
          end

          context 'when including active users only' do
            let(:options) { {active_users: true} }

            it 'is the number of active users' do
              expect(subject).to eq 2
            end
          end

          context 'when including users from a group' do
            let(:group) { fixtures.group('foobar').users(user3) }

            let(:options) { {group_id: group.id} }

            it 'is the number of users in the group' do
              expect(subject).to eq 1
            end
          end

          context 'when including users from a segment' do
            let(:segment_id) { 23 }

            before do
              user1.segment(profile, segment_id)
              user3.segment(profile, segment_id)
            end

            let(:options) { {segment_id: segment_id} }

            it 'is the number of users in the segment' do
              expect(subject).to eq 2
            end
          end
        end
      end
    end
  end

  describe '#count_new_users' do
    let(:options) { {} }

    subject { db.count_new_users(profile_id: profile.id, **options) }

    context 'when there are no users' do
      it 'is zero' do
        expect(subject).to eq 0
      end
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('123', id = 1) }
      let!(:user2) { fixtures.user('456', id = 2) }
      let!(:user3) { fixtures.user('789', id = 3) }

      context 'when the users are not in the scoring profile' do
        it 'is zero' do
          expect(subject).to eq 0
        end
      end

      context 'when the users are part of the scoring profile' do
        before do
          user1.profiles(profile)
          user2.profiles(profile)
          user3.profiles(profile)
        end

        context 'when the users are inactive' do
          it 'is zero' do
            expect(subject).to eq 0
          end
        end

        context 'when some users are active' do
          before do
            user1
              .events_by_day(page_view: [0, 0, 0], sign_up: [0, 0])
              .events_all_time(page_view: 3, sign_up: 2)

            user2
              .events_by_day(page_view: [0, -1, -2])
              .events_all_time(page_view: 3)

            user3
              .events_by_day(ran_report: 0)
              .events_all_time(ran_report: 1)
          end

          it 'is the number of new users' do
            expect(subject).to eq 2
          end

          context 'when a user is blacklisted' do
            before { user1.blacklist }

            it 'is omitted from results' do
              expect(subject).to eq 1
            end
          end

          context 'when a user is part of a blacklisted group' do
            before { fixtures.group('foobar').users(user1).blacklist }

            it 'is omitted from results' do
              expect(subject).to eq 1
            end
          end

          context 'when including users from a segment' do
            let(:segment_id) { 23 }

            before do
              user1.segment(profile, segment_id)
            end

            let(:options) { {segment_id: segment_id} }

            it 'is the number of users in the segment' do
              expect(subject).to eq 1
            end
          end
        end
      end
    end
  end
end
