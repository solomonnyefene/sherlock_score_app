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

  describe '#search_globally_for' do
    let(:query) { '' }
    let(:limit) { 10 }

    subject { db.search_globally_for(query, profile.id, limit: limit).map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('1234', id = 1).profiles(profile).traits(email: 'foo@bar.com') }
      let!(:user2) { fixtures.user('5678', id = 2).profiles(profile) }

      context 'when the users are inactive' do
        it 'is a list of users' do
          expect(subject).to eq [
            {
              id: 1,
              tracking_id: '1234',
              email: 'foo@bar.com',
              score: nil,
              score_yesterday: nil,
              score_last_period: nil,
              score_change: nil
            },
            {
              id: 2,
              tracking_id: '5678',
              email: nil,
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
              score: 0.5,
              score_yesterday: 0.25,
              score_last_period: 0.125,
              score_change: 0.25
            },
            {
              id: 2,
              tracking_id: '5678',
              email: nil,
              score: 0.25,
              score_yesterday: 0.375,
              score_last_period: 0,
              score_change: -0.125
            }
          ]
        end

        context 'when searching by tracking ID' do
          let(:query) { '7' }

          it 'is a list of users that match' do
            expect(subject).to eq [
              {
                id: 2,
                tracking_id: '5678',
                email: nil,
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end
        end

        context 'when searching by email' do
          let(:query) { 'bar' }

          it 'is a list of users that match' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              }
            ]
          end
        end

        context 'when no users match the query' do
          let(:query) { 'nobody' }

          it_behaves_like :no_results
        end

        context 'when limiting results' do
          let(:limit) { 1 }

          it 'is the expected number of results' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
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

          it 'is included in the results' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              },
              {
                id: 2,
                tracking_id: '5678',
                email: nil,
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

          it 'is included in the results' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              },
              {
                id: 2,
                tracking_id: '5678',
                email: nil,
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

  describe '#weighted_event_map' do
    let!(:page_view) { fixtures.event(:page_view) }
    let!(:signed_up) { fixtures.event(:signed_up) }

    subject { db.weighted_event_map(profile.id).symbolize_keys }

    context 'when the profile has no weighted events' do
      let(:profile) { double(:profile, id: 1) }

      it 'is empty' do
        expect(subject).to eq({})
      end
    end

    context 'when the profile has weighted events' do
      let(:profile) { fixtures.profile(1).weights(page_view: 10, signed_up: 100) }

      it 'is a map of event IDs => names' do
        expect(subject).to eq({
          page_view.id => 'page_view',
          signed_up.id => 'signed_up'
        })
      end
    end
  end

  describe '#user_blacklist' do
    subject { db.user_blacklist.map(&:symbolize_keys) }

    context 'when the blacklist is empty' do
      it_behaves_like :no_results
    end

    context 'when the blacklist has users' do
      let!(:user1) { fixtures.user('1234', id = 1).blacklist }
      let!(:user2) { fixtures.user('5678', id = 2).blacklist }
      let!(:user3) { fixtures.user('9999', id = 3) }

      it 'is a list of user IDs' do
        expect(subject).to eq [
          {user_id: user1.id},
          {user_id: user2.id}
        ]
      end
    end
  end

  describe '#user_blacklisted?' do
    subject { db.user_blacklisted?(user.id) }

    let!(:user) { fixtures.user('1234') }

    context 'when the user is not blacklisted' do
      it 'is false' do
        expect(subject).to be false
      end
    end

    context 'when the user is blacklisted' do
      before { user.blacklist }

      it 'is true' do
        expect(subject).to be true
      end
    end
  end

  describe '#blacklist_user' do
    subject { db.user_blacklisted?(user.id) }

    let!(:user) { fixtures.user('1234') }

    context 'when the user is not already blacklisted' do
      before { db.blacklist_user(user.id) }

      it 'blacklists the user' do
        expect(subject).to be true
      end
    end

    context 'when the user is already blacklisted' do
      before do
        user.blacklist
        db.blacklist_user(user.id)
      end

      it 'is a noop' do
        expect(subject).to be true
      end
    end
  end

  describe '#whitelist_user' do
    subject { db.user_blacklisted?(user.id) }

    let!(:user) { fixtures.user('1234') }

    context 'when the user is not already blacklisted' do
      before { db.whitelist_user(user.id) }

      it 'is a noop' do
        expect(subject).to be false
      end
    end

    context 'when the user is already blacklisted' do
      before do
        user.blacklist
        db.whitelist_user(user.id)
      end

      it 'whitelists the user' do
        expect(subject).to be false
      end
    end
  end
end
