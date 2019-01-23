require 'rails_helper'

RSpec.describe Refreshers::Score do
  let(:refresher) { described_class.new(score, db) }

  let(:product) { create(:product) }

  let(:lookback) { 7 }

  before do
    fixtures.event(:visited_site, id = 1)
    fixtures.event(:ran_report, id = 2)
  end

  let(:weights) do
    {
      visited_site: 1,
      ran_report: 10
    }
  end

  let(:score) do
    event_weights = weights.map do |name, weight|
      {filter: {type: 'event', event: name.to_s}, weight: weight}
    end

    config = {
      event_weights: event_weights,
      lookback: lookback * 86_400_000
    }

    create(:score, product: product, config: config, lookback: lookback)
  end

  describe '#refresh' do
    subject { refresher.refresh }

    context 'when replacing event weights in the reporting database' do
      let(:event_weights) { fixtures.select(:event_weights, :profile_id, :event_id, :weight) }

      it 'caches event weights' do
        subject

        expect(event_weights).to eq [
          {profile_id: score.id, event_id: 1, weight: 1},
          {profile_id: score.id, event_id: 2, weight: 10}
        ]
      end

      context 'when there are existing rows' do
        before do
          fixtures.insert(:event_weights,
            {profile_id: 9999, event_id: 1, weight: 3},
            {profile_id: 9999, event_id: 3, weight: 4},
            {profile_id: score.id, event_id: 1, weight: 2},
            {profile_id: score.id, event_id: 10, weight: 20},
            {profile_id: score.id, event_id: 100, weight: 200},
          )
        end

        it 'replaces event weights for the current score only' do
          subject

          expect(event_weights).to eq [
            {profile_id: score.id, event_id: 1, weight: 1},
            {profile_id: score.id, event_id: 2, weight: 10},
            {profile_id: 9999, event_id: 1, weight: 3},
            {profile_id: 9999, event_id: 3, weight: 4}
          ]
        end
      end
    end

    context 'when rolling off historical counts' do
      let(:counts_by_day) { fixtures.select(:user_event_counts_by_day, :user_id, :event_id, :days_since_epoch, :count) }

      context 'when there are no counts' do
        it 'is a noop' do
          subject

          expect(counts_by_day).to be_empty
        end
      end

      context 'when there are counts' do
        before do
          fixtures.insert(:user_event_counts_by_day,
            {user_id: 1, event_id: 1, days_since_epoch: db.today - 92, count: 1},
            {user_id: 2, event_id: 2, days_since_epoch: db.today - 91, count: 2},
            {user_id: 3, event_id: 3, days_since_epoch: db.today - 90, count: 3},
            {user_id: 4, event_id: 4, days_since_epoch: db.today - 89, count: 3},
            {user_id: 5, event_id: 5, days_since_epoch: db.today, count: 5},
            {user_id: 6, event_id: 6, days_since_epoch: db.today + 1, count: 6}
          )
        end

        it 'rolls off historical counts' do
          subject

          expect(counts_by_day).to eq [
            {user_id: 3, event_id: 3, days_since_epoch: db.today - 90, count: 3},
            {user_id: 4, event_id: 4, days_since_epoch: db.today - 89, count: 3},
            {user_id: 5, event_id: 5, days_since_epoch: db.today, count: 5},
            {user_id: 6, event_id: 6, days_since_epoch: db.today + 1, count: 6}
          ]
        end
      end
    end
  end
end
