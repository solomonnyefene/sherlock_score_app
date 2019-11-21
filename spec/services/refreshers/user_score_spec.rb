require 'rails_helper'

RSpec.describe Refreshers::UserScore do
  let!(:gatekeeper) { allow(Gatekeeper).to receive(:enabled?).and_return(true) }
  let(:lookback) { 7 }
  let(:product) { create(:product) }
  let(:refresher) { described_class.new(score, connection) }
  let(:score) do
    event_weights =
      weights.map do |name, weight|
        { filter: { type: 'event', event: name.to_s }, weight: weight }
      end

    config = { event_weights: event_weights, lookback: lookback * 86_400_000 }

    create(:score, product: product, config: config, lookback: lookback)
  end
  let(:today) { Time.now.utc.to_i / 86_400 }
  let(:weights) { { visited_site: 1, ran_report: 10 } }


  before do
    fixtures.event(:visited_site, id = 1)
    fixtures.event(:ran_report, id = 2)
  end

  describe '#refresh' do
    subject { refresher.refresh }

    context 'when replacing event weights in the reporting database' do
      let(:event_weights) do
        fixtures.select(:event_weights, :profile_id, :event_id, :weight)
      end

      it 'caches event weights' do
        subject

        expect(event_weights).to eq [
          { profile_id: score.id, event_id: 1, weight: 1 },
          { profile_id: score.id, event_id: 2, weight: 10 }
        ]
      end

      context 'when there are existing rows' do
        before do
          fixtures.insert(
            :event_weights,
            { profile_id: 9_999, event_id: 1, weight: 3 },
            { profile_id: 9_999, event_id: 3, weight: 4 },
            { profile_id: score.id, event_id: 1, weight: 2 },
            { profile_id: score.id, event_id: 10, weight: 20 },
            { profile_id: score.id, event_id: 100, weight: 200 }
          )
        end

        it 'replaces event weights for the current score only' do
          subject

          expect(event_weights).to eq [
            { profile_id: score.id, event_id: 1, weight: 1 },
            { profile_id: score.id, event_id: 2, weight: 10 },
            { profile_id: 9_999, event_id: 1, weight: 3 },
            { profile_id: 9_999, event_id: 3, weight: 4 }
          ]
        end
      end
    end

    context 'when rolling off historical counts' do
      let(:counts_by_day) do
        fixtures.select(
          :user_event_counts_by_day,
          :user_id,
          :event_id,
          :days_since_epoch,
          :count
        )
      end

      context 'when there are no counts' do
        it 'is a noop' do
          subject

          expect(counts_by_day).to be_empty
        end
      end

      context 'when there are counts' do
        before do
          fixtures.insert(
            :user_event_counts_by_day,
            { user_id: 1, event_id: 1, days_since_epoch: today - 92, count: 1 },
            { user_id: 2, event_id: 2, days_since_epoch: today - 91, count: 2 },
            { user_id: 3, event_id: 3, days_since_epoch: today - 90, count: 3 },
            { user_id: 4, event_id: 4, days_since_epoch: today - 89, count: 3 },
            { user_id: 5, event_id: 5, days_since_epoch: today, count: 5 },
            { user_id: 6, event_id: 6, days_since_epoch: today + 1, count: 6 }
          )
        end

        it 'rolls off historical counts' do
          subject

          expect(counts_by_day).to eq [
            {
              user_id: 3, event_id: 3, days_since_epoch: today - 90, count: 3
            },
            {
              user_id: 4, event_id: 4, days_since_epoch: today - 89, count: 3
            },
            { user_id: 5, event_id: 5, days_since_epoch: today, count: 5 },
            {
              user_id: 6, event_id: 6, days_since_epoch: today + 1, count: 6
            }
          ]
        end
      end
    end

    context 'when calculating user scores' do
      def round(f)
        f.round(3)
      end

      let(:calculations) do
        fixtures.select(
          :user_calculations,
          :profile_id,
          :user_id,
          :raw_score,
          :score,
          :score_yesterday,
          :score_last_period,
          :score_change
        )
                .each do |row|
          %i[
            score
            score_yesterday
            score_last_period
            score_change
          ].each { |key| row[key] = round(row[key]) }
        end
      end

      let(:calculations_over_time) do
        fixtures.select(
          :user_calculations_over_time,
          :profile_id,
          :user_id,
          :days_since_epoch,
          :raw_score,
          :score
        )
                .each { |row| row[:score] = round(row[:score]) }
      end

      context 'when there are no users' do
        it 'is a noop' do
          subject

          expect(calculations).to be_empty
          expect(calculations_over_time).to be_empty
        end
      end

      context 'when there are users' do
        let(:total_user_count) { 20 }
        let(:profile_user_count) { 10 }
        let(:blacklisted_user_count) { 0 }

        before do
          # create N users (e.g. user1, user2, user3 ... userN)
          (1..total_user_count).each do |n|
            user = fixtures.user("user#{n}", id = n)

            # in this lookback period, each user does events:
            # - visited_site: n*5 times yesterday (e.g. user1 did it 5 times, user5 did it 25 times)
            # - ran_report: n times `lookback` days ago, e.g. user3 did it 3 times 7 days ago (for 7 day lookback)
            # - logged_in: 3 times yesterday
            user.events_by_day(
              visited_site: [-1] * (5 * n),
              ran_report: [-lookback] * n,
              logged_in: [-1] * 3
            )

            # each user does visited_site n times in the last lookback period
            user.events_by_day(visited_site: [-lookback - 1] * n)

            # each user does some events today too, though these aren't included in the score calculation
            user.events_by_day(
              visited_site: [0] * n, ran_report: [0] * 3, logged_in: [0] * 2
            )

            # only some users are part of the profile
            user.profiles(score.id) if n <= profile_user_count
          end
        end

        def raw_score_today_for_nth_user(n)
          # visited site 5 times (weight=1), ran report 1 time (weight=10):
          (n * 5 * 1) + (n * 1 * 10)
        end

        def raw_score_yesterday_for_nth_user(n)
          # visited site and ran report 1 time each
          (n * 1 * 1) + (n * 1 * 10)
        end

        def raw_score_last_period_for_nth_user(n)
          n # visited site 1 time
        end

        let(:effective_user_count) do
          profile_user_count - blacklisted_user_count
        end
        let(:quantile) { 0.9 }
        let(:quantile_count) { (effective_user_count * quantile).floor }
        let(:lambda) do
          -1 / raw_score_today_for_nth_user(quantile_count + 1).to_f
        end

        def normalize(raw_score)
          1 - Math.exp(raw_score * lambda)
        end

        let(:expected_calculations) do
          (1..profile_user_count).map do |n|
            {
              profile_id: score.id,
              user_id: n,
              raw_score: raw_score_today_for_nth_user(n),
              score: round(normalize(raw_score_today_for_nth_user(n))),
              score_yesterday:
                round(normalize(raw_score_yesterday_for_nth_user(n))),
              score_last_period:
                round(normalize(raw_score_last_period_for_nth_user(n))),
              score_change:
                round(
                  normalize(raw_score_today_for_nth_user(n)) -
                    normalize(raw_score_last_period_for_nth_user(n))
                )
            }
          end
        end

        let(:over_time_lookback) { today - 8 }

        let(:expected_calculations_over_time) do
          (1..profile_user_count).flat_map do |n|
            (over_time_lookback..today).map do |day|
              raw_score = 0
              raw_score += n * 5 * 1 if day >= today # did visited site 5 times yesterday
              if day >= today - lookback + 1 && day < today + 1
                raw_score += n * 1 * 10 # did ran report 1 time, lookback days ago
              end
              raw_score += n * 1 if day >= today - lookback && day < today # did visited site 1 day before the lookback

              {
                profile_id: score.id,
                user_id: n,
                days_since_epoch: day,
                raw_score: raw_score,
                score: round(normalize(raw_score))
              }
            end
          end
        end

        it 'calculates user scores' do
          subject

          expect(calculations).to eq expected_calculations
          expect(calculations_over_time).to eq expected_calculations_over_time
        end

        context 'when rows exist in the table' do
          before do
            fixtures.insert(
              :user_calculations,
              {
                profile_id: 9_999,
                user_id: 1,
                raw_score: 20,
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.375
              },
              {
                profile_id: score.id,
                user_id: 2,
                raw_score: 20,
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.375
              }
            )

            fixtures.insert(
              :user_calculations_over_time,
              {
                profile_id: 9_999,
                user_id: 1,
                days_since_epoch: today - 1,
                raw_score: 20,
                score: 0.5
              },
              {
                profile_id: score.id,
                user_id: 2,
                days_since_epoch: today - 1,
                raw_score: 20,
                score: 0.5
              }
            )
          end

          it 'replaces only rows from the current scoring profile' do
            subject

            expect(calculations).to eq expected_calculations +
                                       [
                                         {
                                           profile_id: 9_999,
                                           user_id: 1,
                                           raw_score: 20,
                                           score: 0.5,
                                           score_yesterday: 0.25,
                                           score_last_period: 0.125,
                                           score_change: 0.375
                                         }
                                       ]

            expect(
              calculations_over_time
            ).to eq expected_calculations_over_time +
                    [
                      {
                        profile_id: 9_999,
                        user_id: 1,
                        days_since_epoch: today - 1,
                        raw_score: 20,
                        score: 0.5
                      }
                    ]
          end
        end

        context 'when a user is blacklisted' do
          let(:blacklisted_user_count) { 1 }

          before { fixtures.user("user#{profile_user_count}").blacklist }

          it 'is omitted from score calculations' do
            subject

            expect(effective_user_count).to eq (profile_user_count - 1)
            expect(calculations).to eq expected_calculations
            expect(calculations_over_time).to eq expected_calculations_over_time
          end
        end

        context 'when a group is blacklisted' do
          let(:blacklisted_user_count) { 2 }

          before do
            userA = fixtures.user("user#{profile_user_count}")
            userB = fixtures.user("user#{profile_user_count - 1}")

            fixtures.group('acme').users(userA, userB).blacklist
          end

          it 'is omitted from score calculations' do
            subject

            expect(effective_user_count).to eq (profile_user_count - 2)
            expect(calculations).to eq expected_calculations
            expect(calculations_over_time).to eq expected_calculations_over_time
          end
        end
      end
    end

    context 'when calculate score trends' do
      let(:lookback) { 30 }

      let(:scores) do
        [
          0.1,
          0.1,
          0.1,
          0.1,
          0.1,
          0.3,
          0.25,
          0.25,
          0.25,
          0.75,
          0.75,
          0.75,
          0.7,
          0.7,
          0.7,
          0.7,
          0,
          0,
          0,
          0,
          0,
          0,
          0.15,
          0.2,
          0.9,
          1.0,
          1.0,
          1.0,
          1.0,
          1.0
        ]
      end

      before do
        time = Time.local(2019, 6, 18, 11, 0)
        Timecop.travel(time)
        over_time_rows =
          Array.new(lookback) do |i|
            {
              profile_id: score.id,
              user_id: 1,
              days_since_epoch: today - lookback + i,
              raw_score: 0,
              score: scores[i]
            }
          end

        # make sure the method still works with zero scores omitted
        without_zeros = over_time_rows.select { |row| row[:score] > 0.0 }

        fixtures.insert(:user_calculations_over_time, *without_zeros)
        refresher.calculate_trend(score.lookback)
      end

      after do
        Timecop.return
      end

      subject do
        fixtures
          .select(
            :user_calculations,
            :score_trend_slope_30d,
            :score_trend_intercept_30d
          )
          .first
      end

      it 'calculates the trend slope' do
        expect(subject[:score_trend_slope_30d].round(2)).to eq 0.02
      end

      it 'calculates the intercept' do
        expect(subject[:score_trend_intercept_30d].ceil).to eq(-370)
      end
    end

    describe '->last_seen' do
      subject do
        fixtures.select(:user_calculations, :last_seen).first[:last_seen]
      end

      describe 'with the most recent event today' do
        let!(:user) do
          fixtures
            .user('1')
            .events_by_day(visited_site: [0])
            .profiles(score.id)
        end

        before { refresher.refresh }

        it { should eq today }
      end

      describe 'with the most recent event outside the lookback window' do
        let!(:user) do
          fixtures
            .user('1')
            .events_by_day(visited_site: [-((lookback * 2) + 1)])
            .profiles(score.id)
        end

        before { refresher.refresh }

        it { should eq(((lookback * 2) + 1).days.ago.to_i / 86_400) }
      end
    end
  end

  describe 'events_not_triggered' do
    let!(:user) do
      fixtures
        .user('1')
        .events_by_day(visited_site: [0])
        .group(group)
        .profiles(score.id)
    end
    let(:group) { fixtures.group('test') }

    before { refresher.refresh }

    subject do
      fixtures.select(:user_calculations, :user_id, :events_not_triggered)
    end

    it do
      should eq [
        { user_id: user.id, events_not_triggered: 'ran_report' }
      ]
    end
  end
end
