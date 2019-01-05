require 'rails_helper'

RSpec.describe ReportingDB::ScoresQueries do
  let(:profile) { fixtures.profile(1) }

  describe '#score_quantiles' do
    let(:bins) { 4 }

    subject { db.score_quantiles(profile.id, bins: bins).map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user0) { fixtures.user('0') }
      let!(:user1) { fixtures.user('1') }
      let!(:user2) { fixtures.user('2') }
      let!(:user3) { fixtures.user('3') }
      let!(:user4) { fixtures.user('4') }
      let!(:user5) { fixtures.user('5') }
      let!(:user6) { fixtures.user('6') }
      let!(:user7) { fixtures.user('7') }
      let!(:user8) { fixtures.user('8') }
      let!(:user9) { fixtures.user('9') }
      let!(:user10) { fixtures.user('10') }

      context 'when the users are inactive' do
        it_behaves_like :no_results
      end

      context 'when the users are active' do
        before do
          user0.score(profile.id, score: 0.0)
          user1.score(profile.id, score: 0.1)
          user2.score(profile.id, score: 0.2)
          user3.score(profile.id, score: 0.3)
          user4.score(profile.id, score: 0.4)
          user5.score(profile.id, score: 0.5)
          user6.score(profile.id, score: 0.6)
          user7.score(profile.id, score: 0.7)
          user8.score(profile.id, score: 0.8)
          user9.score(profile.id, score: 0.9)
          user10.score(profile.id, score: 1.0)
        end

        context 'when there are four bins' do
          it 'is a count for each bucket' do
            expect(subject).to eq [
              {bucket: 4, count: 3}, # 0.75 < N <= 1.0
              {bucket: 3, count: 2}, # 0.5  < N <= 0.75
              {bucket: 2, count: 3}, # 0.25 < N <= 0.5
              {bucket: 1, count: 2}, # 0    < N <= 0.25
            ]
          end
        end

        context 'when there are eight bins' do
          let(:bins) { 8 }

          it 'is a count for each bucket' do
            expect(subject).to eq [
              {bucket: 8, count: 2},
              {bucket: 7, count: 1},
              {bucket: 6, count: 1},
              {bucket: 5, count: 1},
              {bucket: 4, count: 2},
              {bucket: 3, count: 1},
              {bucket: 2, count: 1},
              {bucket: 1, count: 1},
            ]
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

      it 'is the score over time' do
        expect(subject).to eq [
          {
            days_ago: 0,      # FIXME: days ago are shifted by one currently
            avg_score: 0.25,  # (0.125 + 0.375) / 2 -- user3 is omitted
            total_score: 0.5,
            active_users: 2
          },
          {
            days_ago: 1,
            avg_score: 0.125,
            total_score: 0.25,
            active_users: 1
          },
          {
            days_ago: 2,
            avg_score: 0.0625,
            total_score: 0.125,
            active_users: 1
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
              total_score: 0.375,
              active_users: 1
            },
            {
              days_ago: 1,
              avg_score: 0.0,
              total_score: 0.0,
              active_users: 0
            },
            {
              days_ago: 2,
              avg_score: 0.125,
              total_score: 0.125,
              active_users: 1
            }
          ]
        end
      end

      context 'when a user belongs to a blacklisted group' do
        before { fixtures.group('1111').users(user1).blacklist }

        it 'is included in results' do
          expect(subject).to eq [
            {
              days_ago: 0,
              avg_score: 0.375,
              total_score: 0.375,
              active_users: 1
            },
            {
              days_ago: 1,
              avg_score: 0.0,
              total_score: 0.0,
              active_users: 0
            },
            {
              days_ago: 2,
              avg_score: 0.125,
              total_score: 0.125,
              active_users: 1
            }
          ]
        end
      end
    end
  end

  describe '#event_weights' do
    subject { db.event_weights(profile.id).map(&:symbolize_keys) }

    context 'when there are no events' do
      it_behaves_like :no_results
    end

    context 'when there are events' do
      before do
        fixtures.event(:page_view, id = 1)
        fixtures.event(:signed_up, id = 2)
        fixtures.event(:ran_report, id = 3)
      end

      context 'when the events are not part of the profile' do
        it_behaves_like :no_results
      end

      context 'when the events are part of the profile' do
        before do
          fixtures.profile(profile).weights(page_view: 10, signed_up: 100)
        end

        it 'is a list of events and weights' do
          expect(subject).to eq [
            {id: 1, name: 'page_view', weight: 10.0},
            {id: 2, name: 'signed_up', weight: 100.0}
          ]
        end
      end
    end
  end
end
