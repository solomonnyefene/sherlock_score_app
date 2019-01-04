require 'rails_helper'

RSpec.describe ReportingDB::IntegrationWorkerQueries do
  let(:profile) { fixtures.profile(1) }

  let(:segment_id) { 23 }

  describe '#joined_subjects' do
    subject { db.joined_subjects(segment_id: segment_id, profile_id: profile.id).map(&:symbolize_keys) }

    context 'when there are no users' do
      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when there are users' do
      let!(:user1) do
        fixtures
          .user('123', id = 1)
          .traits(email: 'foo@acme.com')
          .score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
      end

      let!(:user2) do
        fixtures
          .user('567', id = 2)
          .traits(email: 'bar@acme.com')
          .score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
      end

      let!(:user3) { fixtures.user('890', id = 3) }
      let!(:user4) { fixtures.user('321', id = 4) }

      context 'when there are no segments' do
        it 'is empty' do
          expect(subject).to be_empty
        end
      end

      context 'when users belong to the segment' do
        before do
          user1.segment(profile, segment_id)
          user2.segment(profile, segment_id)
          user3.segment(profile, segment_id)
        end

        context 'when no users were in the segment previously' do
          it 'is a list of joined users' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '123',
                customer_id: '123',
                email: 'foo@acme.com',
                score: 50.0
              },
              {
                id: 2,
                tracking_id: '567',
                customer_id: '567',
                email: 'bar@acme.com',
                score: 25.0
              },
              {
                id: 3,
                tracking_id: '890',
                customer_id: '890',
                email: nil,
                score: nil
              }
            ]
          end
        end

        context 'when some users were in the segment previously' do
          before do
            user1.previous_segment(profile, segment_id)
            user3.previous_segment(profile, segment_id)
          end

          it 'is a list of joined users' do
            expect(subject).to eq [
              {
                id: 2,
                tracking_id: '567',
                customer_id: '567',
                email: 'bar@acme.com',
                score: 25.0
              }
            ]
          end
        end

        context 'when all users were in the segment previously' do
          before do
            user1.previous_segment(profile, segment_id)
            user2.previous_segment(profile, segment_id)
            user3.previous_segment(profile, segment_id)
            user4.previous_segment(profile, segment_id)
          end

          it 'is empty' do
            expect(subject).to be_empty
          end
        end
      end
    end
  end

  describe '#dropped_subjects' do
    subject { db.dropped_subjects(segment_id: segment_id, profile_id: profile.id).map(&:symbolize_keys) }

    context 'when there are no users' do
      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when there are users' do
      let!(:user1) do
        fixtures
          .user('123', id = 1)
          .traits(email: 'foo@acme.com')
          .score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
      end

      let!(:user2) do
        fixtures
          .user('567', id = 2)
          .traits(email: 'bar@acme.com')
          .score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
      end

      let!(:user3) { fixtures.user('890', id = 3) }
      let!(:user4) { fixtures.user('321', id = 4) }

      context 'when there are no segments' do
        it 'is empty' do
          expect(subject).to be_empty
        end
      end

      context 'when users belonged to the segment previously' do
        before do
          user1.previous_segment(profile, segment_id)
          user2.previous_segment(profile, segment_id)
          user3.previous_segment(profile, segment_id)
        end

        context 'when no users were in the segment previously' do
          it 'is a list of dropped users' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '123',
                customer_id: '123',
                email: 'foo@acme.com',
                score: 50.0
              },
              {
                id: 2,
                tracking_id: '567',
                customer_id: '567',
                email: 'bar@acme.com',
                score: 25.0
              },
              {
                id: 3,
                tracking_id: '890',
                customer_id: '890',
                email: nil,
                score: nil
              }
            ]
          end
        end

        context 'when some users are in the segment now' do
          before do
            user1.segment(profile, segment_id)
            user3.segment(profile, segment_id)
          end

          it 'is a list of dropped users' do
            expect(subject).to eq [
              {
                id: 2,
                tracking_id: '567',
                customer_id: '567',
                email: 'bar@acme.com',
                score: 25.0
              }
            ]
          end
        end

        context 'when all users are in the segment now' do
          before do
            user1.segment(profile, segment_id)
            user2.segment(profile, segment_id)
            user3.segment(profile, segment_id)
            user4.segment(profile, segment_id)
          end

          it 'is empty' do
            expect(subject).to be_empty
          end
        end
      end
    end
  end

  describe '#all_users' do
    let(:lookback) { 7 }

    subject { db.all_users(profile_id: profile.id, lookback: lookback).map(&:symbolize_keys) }

    context 'when there are no users' do
      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('1234', id = 1).profiles(profile).traits(email: 'foo@acme.com') }
      let!(:user2) { fixtures.user('5678', id = 2).profiles(profile).traits(email: 'bar@acme.com') }
      let!(:user3) { fixtures.user('9999', id = 3).profiles(profile) }

      context 'when the users are inactive' do
        it 'is empty' do
          expect(subject).to be_empty
        end
      end

      context 'when the users are active' do
        before do
          profile.weights(page_view: 1, signed_up: 2)

          user1
            .score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
            .events_by_day(
              page_view: [
                0, # not included currently
                -1,
                -7,
                -8 # not included
              ]
            )

          user2
            .score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
            .events_by_day(
              page_view: -1,
              signed_up: [-1, -2, -30]
            )

          user2.segment(profile, 1).segment(profile, 2)

          fixtures.group('acme', id = 45).users(user2)
        end

        it 'is a list of active users' do
          expect(subject).to eq [
            {
              id: 1,
              tracking_id: '1234',
              segments: nil,
              groups: nil,
              email: 'foo@acme.com',
              customer_id: '1234',
              score: 0.5,
              score_yesterday: 0.25,
              score_last_period: 0.125,
              user_id: 1,
              page_view: 2,
              signed_up: 0,
              score_change: 0.25
            },
            {
              id: 2,
              tracking_id: '5678',
              segments: '1,2',
              groups: '45',
              email: 'bar@acme.com',
              customer_id: '5678',
              score: 0.25,
              score_yesterday: 0.375,
              score_last_period: 0.0,
              user_id: 2,
              page_view: 1,
              signed_up: 2,
              score_change: -0.125
            }
          ]
        end
      end
    end
  end

  describe '#all_groups' do
    let(:lookback) { 7 }

    let(:display_trait) { 'name' }
    let(:trait_scope) { 'group' }
    let(:id_trait) { 'group_id' }

    subject { db.all_groups(profile_id: profile.id, display_trait: display_trait, trait_scope: trait_scope, id_trait: id_trait).map(&:symbolize_keys) }

    context 'when there are no users' do
      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('1234', id = 1).profiles(profile).traits(email: 'foo@acme.com') }
      let!(:user2) { fixtures.user('5678', id = 2).profiles(profile).traits(email: 'bar@acme.com') }
      let!(:user3) { fixtures.user('9999', id = 3).profiles(profile) }

      context 'when the users are not part of a group' do
        it 'is empty' do
          expect(subject).to be_empty
        end
      end

      context 'when the users are part of groups' do
        let!(:group1) { fixtures.group('11', id = 5).traits(name: 'ACME').users(user1, user2) }
        let!(:group2) { fixtures.group('22', id = 6).traits(name: 'xyz').users(user3).segment(profile, 1).segment(profile, 2) }

        before do
          user1.traits(group_id: '11')
          user2.traits(group_id: '11')
          user3.traits(group_id: '22')
        end

        context 'when the users are inactive' do
          it 'is a list of groups' do
            expect(subject).to eq [
              {
                id: 5,
                name: 'ACME',
                id_trait_value: '11',
                score: 0.0,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: 0.0,
                total_score: 0.0,
                total_users: 2,
                active_users: 0,
                active_user_percentage: 0.0,
                tracking_id: '11',
                segments: nil
              },
              {
                id: 6,
                name: 'xyz',
                id_trait_value: '22',
                score: 0.0,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: 0.0,
                total_score: 0.0,
                total_users: 1,
                active_users: 0,
                active_user_percentage: 0.0,
                tracking_id: '22',
                segments: '1,2'
              },
            ]
          end
        end

        context 'when the users are active' do
          before do
            user1.score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
            user2.score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
          end

          it 'is a list of groups' do
            expect(subject).to eq [
              {
                id: 5,
                name: 'ACME',
                id_trait_value: '11',
                score: 0.375,
                score_yesterday: 0.3125,
                score_last_period: 0.125,
                score_change: 0.0625,
                total_score: 0.75,
                total_users: 2,
                active_users: 2,
                active_user_percentage: 1.0, # FIXME: not really a percentage though is it
                tracking_id: '11',
                segments: nil
              },
              {
                id: 6,
                name: 'xyz',
                id_trait_value: '22',
                score: 0.0,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: 0.0,
                total_score: 0.0,
                total_users: 1,
                active_users: 0,
                active_user_percentage: 0.0,
                tracking_id: '22',
                segments: '1,2'
              },
            ]
          end

          context 'when using a user-scoped name' do
            let(:display_trait) { 'account_name' }
            let(:trait_scope) { 'user' }

            before do
              user1.traits(account_name: 'acme co')
              user3.traits(account_name: 'xyz inc.')
            end

            it 'is a list of groups' do
              expect(subject).to eq [
                {
                  id: 5,
                  name: 'acme co',
                  id_trait_value: '11',
                  score: 0.375,
                  score_yesterday: 0.3125,
                  score_last_period: 0.125,
                  score_change: 0.0625,
                  total_score: 0.75,
                  total_users: 2,
                  active_users: 2,
                  active_user_percentage: 1.0, # FIXME: not really a percentage though is it
                  tracking_id: '11',
                  segments: nil
                },
                {
                  id: 6,
                  name: 'xyz inc.',
                  id_trait_value: '22',
                  score: 0.0,
                  score_yesterday: nil,
                  score_last_period: nil,
                  score_change: 0.0,
                  total_score: 0.0,
                  total_users: 1,
                  active_users: 0,
                  active_user_percentage: 0.0,
                  tracking_id: '22',
                  segments: '1,2'
                },
              ]
            end
          end
        end
      end
    end
  end
end
