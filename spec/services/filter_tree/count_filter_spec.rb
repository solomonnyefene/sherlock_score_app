require 'rails_helper'

RSpec.describe FilterTree::CountFilter do
  let(:type) { 'count' }
  let(:scope) { 'account' }
  let(:timezone) { 'UTC' }
  let(:score_id) { 1 }
  let(:ambit) { 'total' }
  let(:comparison_mode) { 'greater_than' }
  let(:comparison_string) { '10' }
  let(:comparison_range_min) { 1 }
  let(:comparison_range_max) { 10 }

  let(:filter) do
    described_class.new(
      type: type,
      db: db,
      scope: scope,
      timezone: timezone,
      score_id: score_id,
      ambit: ambit,
      comparison_mode: comparison_mode,
      comparison_string: comparison_string,
      comparison_range_min: comparison_range_min,
      comparison_range_max: comparison_range_max
    )
  end

  subject { filter }

  describe 'validations' do
    context 'when type is not "count"' do
      let(:type) { 'event' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end

    context 'when score ID is absent' do
      let(:score_id) { nil }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Score can't be blank"
      end
    end

    context 'when score ID is an incorrect type' do
      let(:score_id) { 3.14 }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Score must be an integer'
      end
    end

    context 'when ambit is an invalid type' do
      let(:ambit) { 'inactive' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Ambit must be one of "total", "active"'
      end
    end

    context 'when scope is user' do
      let(:scope) { 'user' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Expression tree containing a "count" filter must have account scoping'
      end
    end

    context 'when comparison mode is invalid' do
      let(:comparison_mode) { 'greater_than_and_less_than' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Comparison mode must be one of "any_value", "empty", "contains", "starts_with", "begins_with", "ends_with", "equals", "greater_than", "less_than", "greater_than_or_equal_to", "less_than_or_equal_to", "in_range", "in"'
      end
    end
  end

  describe '#to_h' do
    it 'properly serializes the filter' do
      expect(subject.to_h.symbolize_keys).to eq(
        type: 'count',
        negate: false,
        scoreId: 1,
        ambit: 'total',
        comparisonMode: 'greater_than',
        comparisonString: '10',
        comparisonRangeMin: 1,
        comparisonRangeMax: 10,
      )
    end
  end

  describe '#to_sql' do
    subject { normalize_sql(filter.to_sql) }

    let(:comparison_mode) { 'greater_than' }
    let(:comparison_string) { '10' }

    context 'when scope is account' do
      let(:scope) { 'account' }

      context 'when ambit is total' do
        let(:ambit) { 'total' }

        it 'returns an appropriate SQL query' do
          expect(subject).to eq(normalize_sql(%[
            SELECT group_id
            FROM (
              SELECT group_id, COUNT(user_id) AS count
              FROM user_groups
              GROUP BY group_id
              HAVING count > 10
            ) AS total_users_query
          ]))
        end
      end

      before { Timecop.freeze('2018-11-12') } # 17847 days since epoch
      after { Timecop.return }

      context 'when ambit is active' do
        let!(:event) { fixtures.event('visited site') }
        let(:score) { create(:score, lookback: 7) }
        let(:score_id) { score.id }
        let(:ambit) { 'active' }

        it 'returns an appropriate SQL query' do
          expect(subject).to eq(normalize_sql(%[
            SELECT group_id
            FROM (
              SELECT group_id, COUNT(DISTINCT(user_id)) AS count
              FROM user_groups
              INNER JOIN user_event_scores_by_day USING(user_id)
              WHERE profile_id = #{score.id}
                AND score > 0
                AND days_since_epoch >= 17847 - #{score.lookback}
                AND days_since_epoch < 17847
              GROUP BY group_id
              HAVING count > 10
            ) AS active_users_query
          ]))
        end
      end
    end
  end
end
