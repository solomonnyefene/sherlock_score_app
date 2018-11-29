require 'rails_helper'

RSpec.describe FilterTree::LastActiveFilter do
  let(:type) { 'last_active' }

  it_behaves_like :filters

  describe 'validations' do
    context 'when type is not "last_active"' do
      subject { described_class.new(type: 'foo', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end

    context 'when score ID is absent' do
      subject { described_class.new(type: 'last_active', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Score can't be blank"
      end
    end

    context 'when score ID is not a number' do
      subject do
        described_class.new(
          type: 'last_active',
          score_id: [],
          db: db,
          timezone: 'UTC'
        )
      end

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Score is not a number'
      end
    end

    context 'when score ID is not an integer' do
      subject do
        described_class.new(
          type: 'last_active',
          score_id: 3.14,
          db: db,
          timezone: 'UTC'
        )
      end

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Score must be an integer'
      end
    end
  end

  describe '#to_h' do
    subject do
      described_class.new(
        type: 'last_active',
        score_id: 1,
        date_range: {
          type: 'preset',
          preset: 'ever'
        },
        db: db,
        timezone: 'UTC'
      )
    end

    it 'returns a hash with all the relevant properties' do
      expect(subject.to_h.deep_symbolize_keys).to eq(
        type: 'last_active',
        negate: false,
        scoreId: 1,
        dateRange: {
          type: 'preset',
          preset: 'ever'
        }
      )
    end
  end

  describe '#to_sql' do
    before { Timecop.freeze('2018-11-29T00:00:00Z') }
    after  { Timecop.return }

    subject do
      described_class.new(
        type: 'last_active',
        score_id: 1,
        date_range: {
          type: 'preset',
          preset: 'ever'
        },
        db: db,
        timezone: 'UTC',
        scope: scope
      )
    end

    context 'when user-scoped' do
      let(:scope) { 'user' }

      it 'returns the correct SQL' do
        expect(subject.to_sql).to eq(%[
          SELECT user_id
          FROM (
            SELECT user_id, 17864 - MAX(days_since_epoch) - 1 AS days_ago
            FROM user_event_scores_by_day
            WHERE profile_id = 1
            AND days_since_epoch < 17864
            GROUP BY user_id
          ) AS t
          WHERE days_ago BETWEEN 0 AND 90
        ].squish)
      end
    end

    context 'when group-scoped' do
      let(:scope) { 'account' }

      it 'returns the correct SQL' do
        expect(subject.to_sql).to eq(%[
          SELECT group_id
          FROM (
            SELECT group_id, MIN(days_ago) AS days_ago
            FROM (
              SELECT user_id, 17864 - MAX(days_since_epoch) - 1 AS days_ago
              FROM user_event_scores_by_day
              WHERE profile_id = 1
              AND days_since_epoch < 17864
              GROUP BY user_id
            ) AS t
            INNER JOIN user_groups USING (user_id)
            GROUP BY group_id ) AS t2
            WHERE days_ago BETWEEN 0 AND 90
        ].squish)
      end
    end
  end
end
