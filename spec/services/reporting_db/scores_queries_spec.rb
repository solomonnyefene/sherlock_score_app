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

  describe '#score_breakdown' do
    let(:lookback) { 7 }
    let(:options) { {} }

    subject { db.score_breakdown(profile.id, lookback: lookback, **options).map(&:symbolize_keys) }

    context 'when there are no events' do
      it_behaves_like :no_results
    end

    context 'when there are events' do
      let!(:page_view) { fixtures.event(:page_view, id = 1) }
      let!(:signed_up) { fixtures.event(:signed_up, id = 2) }
      let!(:ran_report) { fixtures.event(:ran_report, id = 3) }

      context 'when the events are not part of the scoring profile' do
        it_behaves_like :no_results
      end

      context 'when the events are part of the scoring profile' do
        before do
          fixtures
            .profile(profile)
            .weights(signed_up: 10, ran_report: 100)
        end

        context 'when there are no users' do
          it 'is a list of events' do
            expect(subject).to eq [
              {
                id: 3,
                name: 'ran_report',
                weight: 100.0,
                counts: 0,
                event_score: 0,
                percentage_of_total_score: 0.0
              },
              {
                id: 2,
                name: 'signed_up',
                weight: 10.0,
                counts: 0,
                event_score: 0,
                percentage_of_total_score: 0.0
              }
            ]
          end
        end

        context 'when there are users' do
          let!(:user1) { fixtures.user('foo') }
          let!(:user2) { fixtures.user('bar') }
          let!(:user3) { fixtures.user('baz') }

          context 'when the users are inactive' do
            it 'is a list of events' do
              expect(subject).to eq [
                {
                  id: 3,
                  name: 'ran_report',
                  weight: 100.0,
                  counts: 0,
                  event_score: 0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: 2,
                  name: 'signed_up',
                  weight: 10.0,
                  counts: 0,
                  event_score: 0,
                  percentage_of_total_score: 0.0
                }
              ]
            end
          end

          context 'when the users are active' do
            before do
              user1
                .profiles(profile)
                .events_by_day(
                  page_view: [0, -1, -7, -30], # not included: event is not part of the profile
                  signed_up: [
                    0,  # today is not included
                    -1,
                    -3,
                    -4,
                    -5,
                    -7,
                    -8  # not included since it's outside the lookback
                  ],
                ).score(profile, score: 0.25, raw_score: 50)

              user2
                .profiles(profile)
                .events_by_day(ran_report: [-1, -3, -5], signed_up: [-1, -2, -3, -4, -5])
                .score(profile, score: 1.0, raw_score: 350)
            end

            let(:event2_row) do
              {
                id: 2,
                name: 'signed_up',
                weight: 10.0,
                counts: 10,
                event_score: 100,
                percentage_of_total_score: 25.0
              }
            end

            let(:event3_row) do
              {
                id: 3,
                name: 'ran_report',
                weight: 100.0,
                counts: 3,
                event_score: 300,
                percentage_of_total_score: 75.0
              }
            end

            it 'is a list of events' do
              expect(subject).to eq [event3_row, event2_row]
            end

            context 'when sorting by a custom field' do
              let(:options) { {by: by, order: order} }

              context 'when sorting by name' do
                let(:by) { 'name' }

                context 'when sorting in ascending order' do
                  let(:order) { 'ASC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event3_row, event2_row]
                  end
                end

                context 'when sorting in descending order' do
                  let(:order) { 'DESC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event2_row, event3_row]
                  end
                end
              end

              context 'when sorting by count' do
                let(:by) { 'counts' }

                context 'when sorting in ascending order' do
                  let(:order) { 'ASC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event3_row, event2_row]
                  end
                end

                context 'when sorting in descending order' do
                  let(:order) { 'DESC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event2_row, event3_row]
                  end
                end
              end

              context 'when sorting by score' do
                let(:by) { 'event_score' }

                context 'when sorting in ascending order' do
                  let(:order) { 'ASC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event2_row, event3_row]
                  end
                end

                context 'when sorting in descending order' do
                  let(:order) { 'DESC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event3_row, event2_row]
                  end
                end
              end
            end

            context 'when a user is blacklisted' do
              before { user2.blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [
                  {
                    id: 2,
                    name: 'signed_up',
                    weight: 10.0,
                    counts: 5,
                    event_score: 50,
                    percentage_of_total_score: 100.0
                  },
                  {
                    id: 3,
                    name: 'ran_report',
                    weight: 100.0,
                    counts: 0,
                    event_score: 0,
                    percentage_of_total_score: 0.0
                  }
                ]
              end
            end

            context 'when a user is part of a blacklisted group' do
              before { fixtures.group('123').users(user2).blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [
                  {
                    id: 2,
                    name: 'signed_up',
                    weight: 10.0,
                    counts: 5,
                    event_score: 50,
                    percentage_of_total_score: 100.0
                  },
                  {
                    id: 3,
                    name: 'ran_report',
                    weight: 100.0,
                    counts: 0,
                    event_score: 0,
                    percentage_of_total_score: 0.0
                  }
                ]
              end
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
