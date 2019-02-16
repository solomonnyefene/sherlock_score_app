require 'rails_helper'

RSpec.describe ReportingDB::OverTimeQueries do
  let(:profile) { fixtures.profile(1) }

  let(:page_view) { fixtures.event(:page_view) }
  let(:signed_up) { fixtures.event(:signed_up) }
  let(:ran_report) { fixtures.event(:ran_report) }

  describe '#score_over_time_for_user' do
    subject { db.score_over_time_for_user(profile.id, user.id).map(&:symbolize_keys) }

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
          user.score_over_time(profile,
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
    subject { db.score_over_time_for_account(profile.id, group.id).map(&:symbolize_keys) }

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

        context 'when the users are inactive' do
          it_behaves_like :no_results
        end

        context 'when the users are active' do
          before do
            user1.score_over_time(profile,
              {days_ago: 0, raw_score: 1200, score: 0.1}, # today's data is not included
              {days_ago: -1, raw_score: 1000, score: 0.125 },
              {days_ago: -2, raw_score: 2000, score: 0.25 },
              {days_ago: -3, raw_score: 0, score: 0 },
            )

            user2.score_over_time(profile,
              {days_ago: -1, raw_score: 3000, score: 0.375 },
              {days_ago: -2, raw_score: 0, score: 0 },
              {days_ago: -3, raw_score: 1000, score: 0.125 },
            )
          end

          it 'is the account score over time' do
            expect(subject).to eq [
              {
                days_ago: 0,      # FIXME: days ago are shifted by one currently
                avg_score: 0.25,  # (0.125 + 0.375) / 2 -- user3 is omitted
                total_score: 0.5
              },
              {
                days_ago: 1,
                avg_score: 0.25,  # 0.25 / 1 -- user2 and user3 are omitted
                total_score: 0.25
              },
              {
                days_ago: 2,
                avg_score: 0.125, # 0.125 / 1 -- user1 and user3 are omitted
                total_score: 0.125,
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
                  total_score: 0.375
                },
                {
                  days_ago: 1,
                  avg_score: nil,
                  total_score: nil,
                },
                {
                  days_ago: 2,
                  avg_score: 0.125,
                  total_score: 0.125,
                }
              ]
            end
          end

          context 'when the group is blacklisted' do
            before { group.blacklist }

            it 'is included in results' do
              expect(subject).to eq [
                {
                  days_ago: 0,
                  avg_score: 0.25,
                  total_score: 0.5
                },
                {
                  days_ago: 1,
                  avg_score: 0.25,
                  total_score: 0.25
                },
                {
                  days_ago: 2,
                  avg_score: 0.125,
                  total_score: 0.125,
                }
              ]
            end
          end
        end
      end
    end
  end

  describe '#score_over_time' do
    subject { db.score_over_time(profile.id).map(&:symbolize_keys) }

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
        user1.score_over_time(profile,
          {days_ago: 0, raw_score: 1200, score: 0.1}, # today's data is not included
          {days_ago: -1, raw_score: 1000, score: 0.125 },
          {days_ago: -2, raw_score: 2000, score: 0.25 },
          {days_ago: -3, raw_score: 0, score: 0 },
        )

        user2.score_over_time(profile,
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
    subject { db.over_time_for_event(event_id: event.id, profile_id: profile.id).map(&:symbolize_keys) }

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
end
