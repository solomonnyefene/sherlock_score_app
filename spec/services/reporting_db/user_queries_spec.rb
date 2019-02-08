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
end
