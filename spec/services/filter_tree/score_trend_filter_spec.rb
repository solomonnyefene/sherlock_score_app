require 'rails_helper'

RSpec.describe FilterTree::ScoreTrendFilter do
  let(:type) { 'score_trend' }

  context 'it behaves similar to particle filters' do
    it_behaves_like :filters

    describe 'validations' do
      context 'when type is not "score_trend"' do
        subject { described_class.new(type: 'wutang', db: db, timezone: 'UTC') }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include 'Type is invalid'
        end
      end

      context 'when negate is not a boolean' do
        subject { described_class.new(negate: 'wutang', db: db) }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include 'Negate must be a Boolean'
        end
      end

      context 'when score id is absent' do
        subject do
          described_class.new(
            type: 'score_trend',
            negate: false,
            score_id: nil,
            db: db,
            timezone: 'UTC',
          )
        end

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include "Score can't be blank"
        end
      end

      context 'when score id is not a number' do
        subject do
          described_class.new(
            type: 'score_trend',
            negate: false,
            score_id: [],
            db: db,
            timezone: 'UTC',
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

      context 'when score id is not an integer' do
        subject do
          described_class.new(
            type: 'score_trend',
            negate: false,
            score_id: 3.14,
            db: db,
            timezone: 'UTC',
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

      context 'when validating comparison modes and values' do
        let(:mode) { 'any_value' }
        let(:value) { nil }
        let(:min) { nil }
        let(:max) { nil }

        subject do
          described_class.new(
            db: db,
            type: type,
            score_id: 1,
            comparison_mode: mode,
            comparison_string: value,
            comparison_range_min: min,
            comparison_range_max: max
          )
        end

        context 'when comparison mode is "equals" and value is nil' do
          let(:mode) { 'equals' }
          let(:value) { nil }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include "Comparison string can't be blank"
          end
        end

        context 'when comparison mode is "equals" and value is not a number' do
          let(:mode) { 'equals' }
          let(:value) { 'wutang' }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include 'Comparison string is not a number'
          end
        end

        context 'when comparison mode is "greater_than" and value is nil' do
          let(:mode) { 'greater_than' }
          let(:value) { nil }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include "Comparison string can't be blank"
          end
        end

        context 'when comparison mode is "greater_than" and value is not a number' do
          let(:mode) { 'greater_than' }
          let(:value) { 'wutang' }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include "Comparison string is not a number"
          end
        end

        context 'when comparison mode is "greater_than_or_equal_to" and value is nil' do
          let(:mode) { 'greater_than_or_equal_to' }
          let(:value) { nil }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include "Comparison string can't be blank"
          end
        end

        context 'when comparison mode is "greater_than_or_equal_to" and value is not a number' do
          let(:mode) { 'greater_than_or_equal_to' }
          let(:value) { 'wutang' }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include 'Comparison string is not a number'
          end
        end

        context 'when comparison mode is "less_than" and value is nil' do
          let(:mode) { 'less_than' }
          let(:value) { nil }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include "Comparison string can't be blank"
          end
        end

        context 'when comparison mode is "less_than" and value is not a number' do
          let(:mode) { 'less_than' }
          let(:value) { 'wutang' }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include "Comparison string is not a number"
          end
        end

        context 'when comparison mode is "less_than_or_equal_to" and value is nil' do
          let(:mode) { 'less_than_or_equal_to' }
          let(:value) { nil }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include "Comparison string can't be blank"
          end
        end

        context 'when comparison mode is "less_than_or_equal_to" and value is not a number' do
          let(:mode) { 'less_than_or_equal_to' }
          let(:value) { 'wutang' }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include "Comparison string is not a number"
          end
        end

        context 'when comparison mode is "in_range" and min/max is nil' do
          let(:mode) { 'in_range' }
          let(:value) { nil }
          let(:min) { nil }
          let(:max) { nil }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include 'Min is not a number'
            expect(subject.errors.full_messages).to include 'Max is not a number'
          end
        end

        context 'when comparison mode is "in_range" and min/max are present' do
          let(:mode) { 'in_range' }
          let(:value) { nil }
          let(:min) { 10 }
          let(:max) { 100 }

          it 'is valid' do
            expect(subject.valid?).to eq true
          end
        end

        context 'when comparison mode is "in_range" and min/max are not integers' do
          let(:mode) { 'in_range' }
          let(:value) { nil }
          let(:min) { 10.5 }
          let(:max) { 100.3 }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include 'Min must be an integer'
            expect(subject.errors.full_messages).to include 'Max must be an integer'
          end
        end

        context 'when comparison mode is "in_range" and min is greater than max' do
          let(:mode) { 'in_range' }
          let(:value) { nil }
          let(:min) { 10 }
          let(:max) { 3 }

          it 'is invalid' do
            expect(subject.valid?).to eq false
          end

          it 'includes a descriptive error message' do
            subject.valid?

            expect(subject.errors.full_messages).to include 'Min must be less than 3'
            expect(subject.errors.full_messages).to include 'Max must be greater than 10'
          end
        end
      end
    end

    describe '#negate' do
      subject { described_class.new(negate: true, db: db) }

      it 'is the negate value' do
        expect(subject.negate).to eq true
      end

      it 'defaults to false' do
        filter = described_class.new(db: db)

        expect(filter.negate).to eq false
      end
    end

    describe '#comparison_mode' do
      subject { described_class.new(comparison_mode: 'any_value', db: db) }

      it 'is the comparison mode value' do
        expect(subject.comparison_mode).to eq 'any_value'
      end
    end

    describe '#comparison_string' do
      subject { described_class.new(comparison_string: 'wutang', db: db) }

      it 'is the comparison string value' do
        expect(subject.comparison_string).to eq 'wutang'
      end
    end

    describe '#min' do
      subject { described_class.new(comparison_range_min: 10, db: db) }

      it 'is the min range value' do
        expect(subject.min).to eq 10
      end
    end

    describe '#max' do
      subject { described_class.new(comparison_range_max: 10, db: db) }

      it 'is the max range value' do
        expect(subject.max).to eq 10
      end
    end

    describe '#to_h' do
      subject { described_class.new(db: db) }

      it 'includes the negate value' do
        expect(subject.to_h[:negate]).to eq false
      end

      context 'when a comparison mode is provided' do
        subject { described_class.new(comparison_mode: 'any_value', db: db) }

        it 'includes the mode' do
          expect(subject.to_h[:comparisonMode]).to eq 'any_value'
        end
      end

      context 'when a comparison mode is not provided' do
        it 'excludes the comparison mode' do
          expect(subject.to_h).to_not have_key :comparisonMode
        end
      end

      context 'when a comparison string is provided' do
        subject { described_class.new(comparison_string: 'wutang', db: db) }

        it 'includes the value' do
          expect(subject.to_h[:comparisonString]).to eq 'wutang'
        end
      end

      context 'when a comparison string is not provided' do
        it 'excludes the comparison string' do
          expect(subject.to_h).to_not have_key :comparisonString
        end
      end

      context 'when a min is provided' do
        subject { described_class.new(comparison_range_min: 10, db: db) }

        it 'includes the value' do
          expect(subject.to_h[:comparisonRangeMin]).to eq 10
        end
      end

      context 'when a min is not provided' do
        it 'excludes the min' do
          expect(subject.to_h).to_not have_key :comparisonRangeMin
        end
      end

      context 'when a max is provided' do
        subject { described_class.new(comparison_range_max: 10, db: db) }

        it 'includes the value' do
          expect(subject.to_h[:comparisonRangeMax]).to eq 10
        end
      end

      context 'when a max is not provided' do
        it 'excludes the max' do
          expect(subject.to_h).to_not have_key :comparisonRangeMax
        end
      end
    end
  end

  describe '#to_h' do
    subject do
      described_class.new(
        type: 'score_trend',
        negate: false,
        score_id: 1,
        comparison_mode: 'greater_than',
        comparison_string: 10,
        comparison_range_min: 1,
        comparison_range_max: 10,
        db: db,
        timezone: 'UTC'
      )
    end

    it 'returns a hash with the appropriate properties' do
      expect(subject.to_h.symbolize_keys).to eq(
        type: 'score_trend',
        negate: false,
        scoreId: 1,
        comparisonMode: 'greater_than',
        comparisonString: 10,
        comparisonRangeMin: 1,
        comparisonRangeMax: 10
      )
    end
  end

  describe '#to_sql' do
    before do
      seed_event(name: 'visited site')
      Timecop.freeze('2018-11-29T00:00:00Z')
    end

    after { Timecop.return }

    let(:score) { create(:score) }

    subject do
      described_class.new(
        type: 'score_trend',
        negate: false,
        score_id: score.id,
        comparison_mode: 'greater_than',
        comparison_string: 10,
        comparison_range_min: 1,
        comparison_range_max: 10,
        db: db,
        timezone: 'UTC',
        scope: scope
      )
    end

    context 'when user-scoped' do
      let(:scope) { 'user' }

      it 'returns the correct SQL' do
        expect(subject.to_sql.gsub('( ', '(').gsub(' )', ')')).to eq(%[
          SELECT user_id
          FROM (
            SELECT
              user_id,
              score_today - score_yesterday AS score_change
            FROM (
              SELECT
                user_id,
                1 - EXP(SUM(IF(days_since_epoch >= 17864 - 7, score, 0)) * (
                  SELECT -lambda
                  FROM score_parameters
                  WHERE duration = 7
                  AND profile_id = #{score.id}
                )) AS score_today,
                1 - EXP(SUM(IF(days_since_epoch < 17864 - 1, score, 0)) * (
                  SELECT -lambda
                  FROM score_parameters
                  WHERE duration = 7
                  AND profile_id = #{score.id}
                )) AS score_yesterday
              FROM user_event_scores_by_day
              WHERE days_since_epoch >= 17864 - 7 - 1
              AND days_since_epoch < 17864
              AND profile_id = #{score.id}
              GROUP BY user_id
            ) user_scores
          ) user_scores_2
          WHERE score_change >= 0
          AND ABS(score_change) > 0.1
        ].squish.gsub('( ', '(').gsub(' )', ')'))
      end
    end

    context 'when group-scoped' do
      let(:scope) { 'account' }

      it 'returns the correct SQL' do
        expect(subject.to_sql.gsub('( ', '(').gsub(' )', ')')).to eq(%[
          SELECT group_id
          FROM (
            SELECT
              group_id,
              AVG(
                IF(score_today > 0, score_today, NULL)
              ) - AVG(
                IF(score_yesterday > 0, score_yesterday, NULL)
              ) AS score_change
            FROM user_groups
            INNER JOIN (
              SELECT
                user_id,
                1 - EXP(SUM(IF(days_since_epoch >= 17864 - 7, score, 0)) * (
                  SELECT -lambda
                  FROM score_parameters
                  WHERE duration = 7
                  AND profile_id = #{score.id}
                )) AS score_today,
                1 - EXP(SUM(IF(days_since_epoch < 17864 - 1, score, 0)) * (
                  SELECT -lambda
                  FROM score_parameters
                  WHERE duration = 7
                  AND profile_id = #{score.id}
                )) AS score_yesterday
              FROM user_event_scores_by_day
              WHERE days_since_epoch >= 17864 - 7 - 1
              AND days_since_epoch < 17864
              AND profile_id = #{score.id}
              GROUP BY user_id
            ) AS user_scores USING (user_id)
            WHERE user_groups.user_id NOT IN (
              SELECT user_id
              FROM user_blacklist
            )
            GROUP BY group_id
          ) group_scores
          WHERE score_change >= 0
          AND ABS(score_change) > 0.1
        ].squish.gsub('( ', '(').gsub(' )', ')'))
      end
    end
  end
end
