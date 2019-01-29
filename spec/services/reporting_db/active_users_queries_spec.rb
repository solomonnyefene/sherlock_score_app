require 'rails_helper'

RSpec.describe ReportingDB::ActiveUsersQueries do
  let(:profile) { fixtures.profile(1) }

  describe '#count_all_users_within_lookback' do
    let(:lookback) { 7 }

    subject { db.count_all_users_within_lookback(lookback: lookback) }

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

  describe '#top_active_users' do
    let(:limit) { 10 }

    subject { db.top_active_users(profile.id, limit: limit).map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('1234', id = 1).profiles(profile).traits(email: 'foo@bar.com') }
      let!(:user2) { fixtures.user('5678', id = 2).profiles(profile).traits(name: 'John') }

      context 'when the users are inactive' do
        it_behaves_like :no_results
      end

      context 'when the users are active' do
        before do
          user1.score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
          user2.score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
        end

        it 'is a list of active users' do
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

  describe '#top_active_users_by_event' do
    let(:lookback) { 7 }
    let(:limit) { 10 }

    let!(:page_view) { fixtures.event(:page_view) }
    let!(:signed_up) { fixtures.event(:signed_up) }

    let(:event_id) { page_view.id }

    subject { db.top_active_users_by_event(event_id, profile_id: profile.id, lookback: lookback, limit: limit).map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('1234', id = 1).profiles(profile).traits(email: 'foo@bar.com') }
      let!(:user2) { fixtures.user('5678', id = 2).profiles(profile).traits(name: 'John') }

      context 'when the users are inactive' do
        it_behaves_like :no_results
      end

      context 'when the users are active' do
        before do
          user1
            .events_by_day(page_view: [0, -1, -3, -8], signed_up: -3)
            .score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)

          user2
            .events_by_day(page_view: -1)
            .score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
        end

        context 'when counting page views' do
          let(:event_id) { page_view.id }

          it 'is a list of active users with count > 0' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                name: nil,
                display_name: 'foo@bar.com',
                count: 3,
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
                count: 1,
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end

          context 'when lookback is today only' do
            let(:lookback) { 0 }

            it 'is a list of active users who did the event today' do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: '1234',
                  email: 'foo@bar.com',
                  name: nil,
                  display_name: 'foo@bar.com',
                  count: 1,
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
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
                  tracking_id: '1234',
                  email: 'foo@bar.com',
                  name: nil,
                  display_name: 'foo@bar.com',
                  count: 3,
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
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
                  tracking_id: '5678',
                  email: nil,
                  name: 'John',
                  display_name: 'John',
                  count: 1,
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
                  count: 1,
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end
          end

          context 'when a user is not part of the profile' do
            let!(:user3) do
              fixtures
                .user('foo')
                .events_by_day(page_view: -1)
                .score(profile.id, raw_score: 900, score: 0.125, score_yesterday: 0.0, score_last_period: 0.0, score_change: 0.125)
            end

            it 'is omitted from results' do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: '1234',
                  email: 'foo@bar.com',
                  name: nil,
                  display_name: 'foo@bar.com',
                  count: 3,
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
                  count: 1,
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

          it 'is a list of active users with count > 0' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                name: nil,
                display_name: 'foo@bar.com',
                count: 1,
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              }
            ]
          end
        end
      end
    end
  end
end
