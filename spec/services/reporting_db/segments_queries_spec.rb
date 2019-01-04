require 'rails_helper'

RSpec.describe ReportingDB::SegmentsQueries do
  let(:profile) { fixtures.profile(1) }

  let(:some_other_profile) { 2 }

  describe '#segment_account_info' do
    subject { db.segment_account_info(profile.id) }

    context 'when there are no segments' do
      it 'is empty' do
        expect(subject).to be_empty
      end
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
      it 'is empty' do
        expect(subject).to be_empty
      end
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

      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when the user exists' do
      let!(:user) { fixtures.user('1234') }

      context 'when the user is not part of any segments' do
        it 'is empty' do
          expect(subject).to be_empty
        end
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

      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when the group exists' do
      let!(:group) { fixtures.group('1234') }

      context 'when the group is not part of any segments' do
        it 'is empty' do
          expect(subject).to be_empty
        end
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

    let(:subquery) do
      'SELECT 1 UNION ALL SELECT 2'
    end

    subject { db.preview_user_segment(profile_id: profile.id, subquery: subquery, limit: limit).map(&:symbolize_keys) }

    context 'when there are no users' do
      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('1234', id = 1).traits(email: 'foo@bar.com') }
      let!(:user2) { fixtures.user('5678', id = 2) }

      context 'when the users are inactive' do
        it 'is a list of users' do
          expect(subject).to eq [
            {
              id: 1,
              tracking_id: '1234',
              email: 'foo@bar.com',
              score: 0.0,
              score_yesterday: 0.0,
              score_last_period: 0.0,
              score_change: 0.0
            },
            {
              id: 2,
              tracking_id: '5678',
              email: nil,
              score: 0.0,
              score_yesterday: 0.0,
              score_last_period: 0.0,
              score_change: 0.0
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

        context 'when a subquery is used to filter users' do
          let(:subquery) { 'SELECT 2' }

          it 'is a subset of users' do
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

          context 'when the subquery filters out all users' do
            let(:subquery) { 'SELECT 1000' }

            it 'is empty' do
              expect(subject).to be_empty
            end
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
end
