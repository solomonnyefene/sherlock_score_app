require 'rails_helper'

RSpec.describe FilterTree::ScoreTrendFilter do
  let(:type) { 'score_trend' }

  context 'it behaves similar to particle filters' do
    it_behaves_like :filters

    describe 'validations' do
      context 'when negate is not a boolean' do
        subject { described_class.new(negate: 'wutang') }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include 'Negate must be a Boolean'
        end
      end

      context 'when compare_to is absent' do
        subject do
          described_class.new(
            type: 'score_trend',
            score_id: 1,
            timezone: 'UTC',
            comparisonMode: 'equals',
            comparisonString: '100'
          )
        end

        it 'is valid' do
          expect(subject).to be_valid
        end
      end

      context 'when compare_to is an invalid value' do
        subject do
          described_class.new(
            type: 'score_trend',
            score_id: 1,
            compare_to: 99,
            timezone: 'UTC',
            comparisonMode: 'equals',
            comparisonString: '100'
          )
        end

        it 'is invalid' do
          expect(subject).to be_invalid
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include "Compare to must be one of 1, 7, 30"
        end
      end

      context 'when compare_to is a valid value' do
        subject do
          described_class.new(
            type: 'score_trend',
            score_id: 1,
            compare_to: 7,
            timezone: 'UTC',
            comparisonMode: 'equals',
            comparisonString: '100'
          )
        end

        it 'is valid' do
          expect(subject).to be_valid
        end
      end

      context 'when score id is absent' do
        subject do
          described_class.new(
            type: 'score_trend',
            negate: false,
            score_id: nil,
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

            expect(subject.errors.full_messages).to include 'Min must be less than or equal to 3'
            expect(subject.errors.full_messages).to include 'Max must be greater than or equal to 10'
          end
        end
      end
    end

    describe '#negate' do
      subject { described_class.new(negate: true) }

      it 'is the negate value' do
        expect(subject.negate).to eq true
      end

      it 'defaults to false' do
        filter = described_class.new

        expect(filter.negate).to eq false
      end
    end

    describe '#comparison_mode' do
      subject { described_class.new(comparison_mode: 'any_value') }

      it 'is the comparison mode value' do
        expect(subject.comparison_mode).to eq 'any_value'
      end
    end

    describe '#comparison_string' do
      subject { described_class.new(comparison_string: 'wutang') }

      it 'is the comparison string value' do
        expect(subject.comparison_string).to eq 'wutang'
      end
    end

    describe '#min' do
      subject { described_class.new(comparison_range_min: 10) }

      it 'is the min range value' do
        expect(subject.min).to eq 10
      end
    end

    describe '#max' do
      subject { described_class.new(comparison_range_max: 10) }

      it 'is the max range value' do
        expect(subject.max).to eq 10
      end
    end

    describe '#to_h' do
      subject { described_class.new }

      it 'includes the negate value' do
        expect(subject.to_h[:negate]).to eq false
      end

      context 'when a comparison mode is provided' do
        subject { described_class.new(comparison_mode: 'any_value') }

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
        subject { described_class.new(comparison_string: 'wutang') }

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
        subject { described_class.new(comparison_range_min: 10) }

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
        subject { described_class.new(comparison_range_max: 10) }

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

  describe 'matching' do
    let(:profile) { fixtures.profile(1) }

    before { fixtures.event('visited site') }
    before { create(:score, id: profile.id) }

    subject do
      raise filter.errors.full_messages.join(', ') unless filter.valid?
      prefix = scope == 'user' ? 'user' : 'group'
      connection.query(filter.sql, *filter.args).pluck("#{prefix}_id").uniq.sort
    end

    let(:negate) { false }

    let(:filter) do
      described_class.new(type: 'score_trend', timezone: 'UTC', score_id: profile.id, negate: negate, scope: scope, **options)
    end

    let(:options) do
      {
        comparisonMode: 'greater_than_or_equal_to',
        comparisonString: 0
      }
    end

    context 'when matching users' do
      let(:scope) { 'user' }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }
        let!(:user4) { fixtures.user('000', id = 4) }
        let!(:user6) { fixtures.user('023', id = 6) }
        let!(:user7) { fixtures.user('034', id = 7) }

        context 'when the users are part of the profile' do
          before { profile.users(user1, user2, user3, user4, user6, user7) }

          context 'when the users have no score' do
            it 'is a list of users with score change >= 0 (all profile users)' do
              expect(subject).to eq [1, 2, 3, 4, 6, 7]
            end
          end

          context 'when the users have a score' do
            before do
              # positive score change
              user1.calculations(profile.id, score: 0.75, score_change: 0.5)
              user2.calculations(profile.id, score: 1.0, score_change: 0.75)

              # explicit score of zero
              user3.calculations(profile.id, score: 0.0, score_change: 0.0)

              # user4 has an implicit score of zero (no row in user_calculations*)

              # negative score change
              user6.calculations(profile.id, score: 0.25, score_change: -0.5)
              user7.calculations(profile.id, score: 0.25, score_change: -0.75)

              user1.calculations_over_time(profile.id,
                {days_ago: 0, score: 0.75},
                {days_ago: -1, score: 0.1},
                {days_ago: -2, score: 0.2},
                {days_ago: -3, score: 0.3},
                {days_ago: -4, score: 0.4},
                {days_ago: -5, score: 0.5},
                {days_ago: -6, score: 0.6},
                {days_ago: -7, score: 0.25},
                {days_ago: -8, score: 0.7}
              )
              user2.calculations_over_time(profile.id,
                {days_ago: 0, score: 1.0},
                {days_ago: -1, score: 0.1},
                {days_ago: -2, score: 0.2},
                {days_ago: -3, score: 0.3},
                {days_ago: -4, score: 0.4},
                {days_ago: -5, score: 0.5},
                {days_ago: -6, score: 0.6},
                {days_ago: -7, score: 0.25},
                {days_ago: -8, score: 0.7}
              )
              user3.calculations_over_time(profile.id,
                {days_ago: 0, score: 0.0},
                {days_ago: -1, score: 0.1},
                {days_ago: -2, score: 0.2},
                {days_ago: -3, score: 0.3},
                {days_ago: -4, score: 0.4},
                {days_ago: -5, score: 0.5},
                {days_ago: -6, score: 0.6},
                {days_ago: -7, score: 0.0},
                {days_ago: -8, score: 0.7}
              )
              user6.calculations_over_time(profile.id,
                {days_ago: 0, score: 0.25},
                {days_ago: -1, score: 0.1},
                {days_ago: -2, score: 0.2},
                {days_ago: -3, score: 0.3},
                {days_ago: -4, score: 0.4},
                {days_ago: -5, score: 0.5},
                {days_ago: -6, score: 0.6},
                {days_ago: -7, score: 0.75},
                {days_ago: -8, score: 0.7}
              )
              user7.calculations_over_time(profile.id,
                {days_ago: 0, score: 0.25},
                {days_ago: -1, score: 0.1},
                {days_ago: -2, score: 0.2},
                {days_ago: -3, score: 0.3},
                {days_ago: -4, score: 0.4},
                {days_ago: -5, score: 0.5},
                {days_ago: -6, score: 0.6},
                {days_ago: -7, score: 1.0},
                {days_ago: -8, score: 0.7}
              )
            end

            context 'when matching positive score changes' do
              it 'is a list of users that have a score change >= 0' do
                expect(subject).to eq [1, 2, 3, 4]
              end

              context 'when comparison mode is "equals"' do
                let(:options) do
                  {
                    comparisonMode: 'equals',
                    comparisonString: value
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'a list of users with score change of zero' do
                    expect(subject).to eq [3, 4]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with a score change of 50' do
                    expect(subject).to eq [1]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is empty' do
                    expect(subject).to be_empty
                  end
                end
              end

              context 'when comparison mode is "greater_than"' do
                let(:options) do
                  {
                    comparisonMode: 'greater_than',
                    comparisonString: value
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is a list of users with score change greater than zero' do
                    expect(subject).to eq [1, 2]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with score change greater than 50' do
                    expect(subject).to eq [2]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is empty' do
                    expect(subject).to be_empty
                  end
                end
              end

              context 'when comparison mode is "greater_than_or_equal_to"' do
                let(:options) do
                  {
                    comparisonMode: 'greater_than_or_equal_to',
                    comparisonString: value
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is a list of users with score change greater than or equal to zero' do
                    expect(subject).to eq [1, 2, 3, 4]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with score change greater than or equal to 50' do
                    expect(subject).to eq [1, 2]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is empty' do
                    expect(subject).to be_empty
                  end
                end
              end

              context 'when comparison mode is "less_than"' do
                let(:options) do
                  {
                    comparisonMode: 'less_than',
                    comparisonString: value,
                    compareTo: 7 # days ago
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is empty' do
                    expect(subject).to be_empty
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with score change less than 50' do
                    expect(subject).to eq [3, 4]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is a list of users with score change less than 100' do
                    expect(subject).to eq [1, 2, 3, 4]
                  end
                end
              end

              context 'when comparison mode is "less_than_or_equal_to"' do
                let(:options) do
                  {
                    comparisonMode: 'less_than_or_equal_to',
                    comparisonString: value
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is list of users with a score change of zero' do
                    expect(subject).to eq [3, 4]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with score change less than or equal to 50' do
                    expect(subject).to eq [1, 3, 4]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is a list of users with score change less than or equal to 100' do
                    expect(subject).to eq [1, 2, 3, 4]
                  end
                end
              end

              context 'when comparison mode is "in_range"' do
                let(:options) do
                  {
                    comparisonMode: 'in_range',
                    comparisonRangeMin: min,
                    comparisonRangeMax: max,
                  }
                end

                context 'when the range is a single value' do
                  let(:min) { 50 }
                  let(:max) { 50 }

                  it 'is a list of users with that score change' do
                    expect(subject).to eq [1]
                  end
                end

                context 'when the range includes all scores' do
                  let(:min) { 0 }
                  let(:max) { 100 }

                  it 'is a list of all users with a score change >= 0' do
                    expect(subject).to eq [1, 2, 3, 4]
                  end
                end
              end
            end

            context 'when matching negative score changes' do
              let(:negate) { true }

              it 'is a list of users that have a score change >= 0' do
                expect(subject).to eq [3, 4, 6, 7]
              end

              context 'when comparison mode is "equals"' do
                let(:options) do
                  {
                    comparisonMode: 'equals',
                    comparisonString: value
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is empty' do
                    expect(subject).to eq [3, 4]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with a score change of 50' do
                    expect(subject).to eq [6]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is empty' do
                    expect(subject).to be_empty
                  end
                end
              end

              context 'when comparison mode is "greater_than"' do
                let(:options) do
                  {
                    comparisonMode: 'greater_than',
                    comparisonString: value
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is a list of users with score change greater than zero' do
                    expect(subject).to eq [6, 7]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with score change greater than 50' do
                    expect(subject).to eq [7]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is empty' do
                    expect(subject).to be_empty
                  end
                end
              end

              context 'when comparison mode is "greater_than_or_equal_to"' do
                let(:options) do
                  {
                    comparisonMode: 'greater_than_or_equal_to',
                    comparisonString: value
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is a list of users with score change greater than or equal to zero' do
                    expect(subject).to eq [3, 4, 6, 7]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with score change greater than or equal to 50' do
                    expect(subject).to eq [6, 7]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is empty' do
                    expect(subject).to be_empty
                  end
                end
              end

              context 'when comparison mode is "less_than"' do
                let(:options) do
                  {
                    comparisonMode: 'less_than',
                    comparisonString: value,
                    compareTo: 7 # days ago
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is empty' do
                    expect(subject).to be_empty
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with score change less than 50' do
                    expect(subject).to eq [3, 4]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is a list of users with score change less than 100' do
                    expect(subject).to eq [3, 4, 6, 7]
                  end
                end
              end

              context 'when comparison mode is "less_than_or_equal_to"' do
                let(:options) do
                  {
                    comparisonMode: 'less_than_or_equal_to',
                    comparisonString: value
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is list of users with a score change of zero' do
                    expect(subject).to eq [3, 4]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of users with score change less than or equal to 50' do
                    expect(subject).to eq [3, 4, 6]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is a list of users with score change less than or equal to 100' do
                    expect(subject).to eq [3, 4, 6, 7]
                  end
                end
              end

              context 'when comparison mode is "in_range"' do
                let(:options) do
                  {
                    comparisonMode: 'in_range',
                    comparisonRangeMin: min,
                    comparisonRangeMax: max,
                  }
                end

                context 'when the range is a single value' do
                  let(:min) { 50 }
                  let(:max) { 50 }

                  it 'is a list of users with that score change' do
                    expect(subject).to eq [6]
                  end
                end

                context 'when the range includes all scores' do
                  let(:min) { 0 }
                  let(:max) { 100 }

                  it 'is a list of all users with a score change >= 0' do
                    expect(subject).to eq [3, 4, 6, 7]
                  end
                end
              end
            end
          end
        end
      end
    end

    context 'when matching accounts' do
      let(:scope) { 'account' }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users and groups' do
        let!(:user1) { fixtures.user('123') }
        let!(:user2) { fixtures.user('456') }
        let!(:user3) { fixtures.user('789') }
        let!(:user4) { fixtures.user('000') }
        let!(:user5) { fixtures.user('012') }
        let!(:user6) { fixtures.user('034') }
        let!(:user7) { fixtures.user('056') }
        let!(:user8) { fixtures.user('078') }

        let!(:user9) { fixtures.user('900') }
        let!(:user10) { fixtures.user('901') }
        let!(:user11) { fixtures.user('902') }
        let!(:user12) { fixtures.user('903') }
        let!(:user13) { fixtures.user('904') }

        let!(:group1) { fixtures.group('acme', id = 1) }
        let!(:group2) { fixtures.group('abc', id = 2) }
        let!(:group3) { fixtures.group('xyz', id = 3) }
        let!(:group4) { fixtures.group('foobar', id = 4) }
        let!(:group5) { fixtures.group('nah', id = 5) }
        let!(:group6) { fixtures.group('zzz', id = 6) }
        let!(:group7) { fixtures.group('yyy', id = 7) }

        context 'when the users are not part of a group' do
          it 'is a list of groups that have a score change >= 0' do
            expect(subject).to eq [1, 2, 3, 4, 5, 6, 7]
          end
        end

        context 'when the users are part of the group' do
          before do
            group1.users(user1, user2, user3, user8)
            group2.users(user4)
            group3.users(user5)
            group4.users(user6, user7)
            # group5 has no users
            group6.users(user9, user10, user11, user12)
            group7.users(user13)
          end

          context 'when the users are part of the profile' do
            before { profile.users(user1, user2, user3, user4, user5, user6, user8, user9, user10, user11, user12, user13) }

            context 'when the users have a score' do
              before do
                # group1:
                group1.calculations(profile.id, score: 0.75, score_change: 0.5)

                # group2 (explicit score change of zero):
                group2.calculations(profile.id, score: 1.0, score_change: 0.0)

                # group3 (implicit score of zero)

                # group4:
                group4.calculations(profile.id, score: 0.75, score_change: 0.75)

                # group5 has no users

                # group6:
                group6.calculations(profile.id, score: 0.25, score_change: -0.5)

                # group7:
                group7.calculations(profile.id, score: 0.25, score_change: -0.75)

                group1.calculations_over_time(profile.id,
                  {days_ago: 0, score: 0.75},
                  {days_ago: -1, score: 0.1},
                  {days_ago: -2, score: 0.2},
                  {days_ago: -3, score: 0.3},
                  {days_ago: -4, score: 0.4},
                  {days_ago: -5, score: 0.5},
                  {days_ago: -6, score: 0.6},
                  {days_ago: -7, score: 0.25},
                  {days_ago: -8, score: 0.7}
                )
                group2.calculations_over_time(profile.id,
                  {days_ago: 0, score: 1.0},
                  {days_ago: -1, score: 0.1},
                  {days_ago: -2, score: 0.2},
                  {days_ago: -3, score: 0.3},
                  {days_ago: -4, score: 0.4},
                  {days_ago: -5, score: 0.5},
                  {days_ago: -6, score: 0.6},
                  {days_ago: -7, score: 1.0},
                  {days_ago: -8, score: 0.7}
                )
                group4.calculations_over_time(profile.id,
                  {days_ago: 0, score: 0.75},
                  {days_ago: -1, score: 0.1},
                  {days_ago: -2, score: 0.2},
                  {days_ago: -3, score: 0.3},
                  {days_ago: -4, score: 0.4},
                  {days_ago: -5, score: 0.5},
                  {days_ago: -6, score: 0.6},
                  {days_ago: -7, score: 0.0},
                  {days_ago: -8, score: 0.7}
                )
                group6.calculations_over_time(profile.id,
                  {days_ago: 0, score: 0.25},
                  {days_ago: -1, score: 0.1},
                  {days_ago: -2, score: 0.2},
                  {days_ago: -3, score: 0.3},
                  {days_ago: -4, score: 0.4},
                  {days_ago: -5, score: 0.5},
                  {days_ago: -6, score: 0.6},
                  {days_ago: -7, score: 0.75},
                  {days_ago: -8, score: 0.7}
                )
                group7.calculations_over_time(profile.id,
                  {days_ago: 0, score: 0.25},
                  {days_ago: -1, score: 0.1},
                  {days_ago: -2, score: 0.2},
                  {days_ago: -3, score: 0.3},
                  {days_ago: -4, score: 0.4},
                  {days_ago: -5, score: 0.5},
                  {days_ago: -6, score: 0.6},
                  {days_ago: -7, score: 1.0},
                  {days_ago: -8, score: 0.7}
                )
              end

              context 'when matching positive score changes' do
                it 'is a list of groups that have a score change >= 0' do
                  expect(subject).to eq [1, 2, 3, 4, 5]
                end

                context 'when comparison mode is "equals"' do
                  let(:options) do
                    {
                      comparisonMode: 'equals',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is a list of groups with a score change of zero' do
                      expect(subject).to eq [2, 3, 5]
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with a score change of 50' do
                      expect(subject).to eq [1]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is empty' do
                      expect(subject).to be_empty
                    end
                  end
                end

                context 'when comparison mode is "greater_than"' do
                  let(:options) do
                    {
                      comparisonMode: 'greater_than',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is a list of groups with score change greater than zero' do
                      expect(subject).to eq [1, 4]
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with score change greater than 50' do
                      expect(subject).to eq [4]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is empty' do
                      expect(subject).to be_empty
                    end
                  end
                end

                context 'when comparison mode is "greater_than_or_equal_to"' do
                  let(:options) do
                    {
                      comparisonMode: 'greater_than_or_equal_to',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is a list of groups with score change greater than or equal to zero' do
                      expect(subject).to eq [1, 2, 3, 4, 5]
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with score change greater than or equal to 50' do
                      expect(subject).to eq [1, 4]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is empty' do
                      expect(subject).to be_empty
                    end
                  end
                end

                context 'when comparison mode is "less_than"' do
                  let(:options) do
                    {
                      comparisonMode: 'less_than',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is empty' do
                      expect(subject).to be_empty
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with score change less than 50' do
                      expect(subject).to eq [2, 3, 5]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is a list of groups with score change less than 100' do
                      expect(subject).to eq [1, 2, 3, 4, 5]
                    end
                  end
                end

                context 'when comparison mode is "less_than_or_equal_to"' do
                  let(:options) do
                    {
                      comparisonMode: 'less_than_or_equal_to',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is list of groups with a score change of zero' do
                      expect(subject).to eq [2, 3, 5]
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with score change less than or equal to 50' do
                      expect(subject).to eq [1, 2, 3, 5]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is a list of groups with score change less than or equal to 100' do
                      expect(subject).to eq [1, 2, 3, 4, 5]
                    end
                  end
                end

                context 'when comparison mode is "in_range"' do
                  let(:options) do
                    {
                      comparisonMode: 'in_range',
                      comparisonRangeMin: min,
                      comparisonRangeMax: max,
                    }
                  end

                  context 'when the range is a single value' do
                    let(:min) { 50 }
                    let(:max) { 50 }

                    it 'is a list of groups with that score change' do
                      expect(subject).to eq [1]
                    end
                  end

                  context 'when the range includes all score changes' do
                    let(:min) { 0 }
                    let(:max) { 100 }

                    it 'is a list of all groups' do
                      expect(subject).to eq [1, 2, 3, 4, 5]
                    end
                  end
                end
              end

              context 'when matching negative score changes' do
                let(:negate) { true }

                it 'is a list of groups that have a score change >= 0' do
                  expect(subject).to eq [2, 3, 5, 6, 7]
                end

                context 'when comparison mode is "equals"' do
                  let(:options) do
                    {
                      comparisonMode: 'equals',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is a list of groups with a score change of zero' do
                      expect(subject).to eq [2, 3, 5]
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with a score change of 50' do
                      expect(subject).to eq [6]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is empty' do
                      expect(subject).to be_empty
                    end
                  end
                end

                context 'when comparison mode is "greater_than"' do
                  let(:options) do
                    {
                      comparisonMode: 'greater_than',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is a list of groups with score change greater than zero' do
                      expect(subject).to eq [6, 7]
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with score change greater than 50' do
                      expect(subject).to eq [7]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is empty' do
                      expect(subject).to be_empty
                    end
                  end
                end

                context 'when comparison mode is "greater_than_or_equal_to"' do
                  let(:options) do
                    {
                      comparisonMode: 'greater_than_or_equal_to',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is a list of groups with score change greater than or equal to zero' do
                      expect(subject).to eq [2, 3, 5, 6, 7]
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with score change greater than or equal to 50' do
                      expect(subject).to eq [6, 7]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is empty' do
                      expect(subject).to be_empty
                    end
                  end
                end

                context 'when comparison mode is "less_than"' do
                  let(:options) do
                    {
                      comparisonMode: 'less_than',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is empty' do
                      expect(subject).to be_empty
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with score change less than 50' do
                      expect(subject).to eq [2, 3, 5]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is a list of groups with score change less than 100' do
                      expect(subject).to eq [2, 3, 5, 6, 7]
                    end
                  end
                end

                context 'when comparison mode is "less_than_or_equal_to"' do
                  let(:options) do
                    {
                      comparisonMode: 'less_than_or_equal_to',
                      comparisonString: value
                    }
                  end

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is list of groups with a score change of zero' do
                      expect(subject).to eq [2, 3, 5]
                    end
                  end

                  context 'when the value is 50' do
                    let(:value) { 50 }

                    it 'is a list of groups with score change less than or equal to 50' do
                      expect(subject).to eq [2, 3, 5, 6]
                    end
                  end

                  context 'when the value is 100' do
                    let(:value) { 100 }

                    it 'is a list of groups with score change less than or equal to 100' do
                      expect(subject).to eq [2, 3, 5, 6, 7]
                    end
                  end
                end

                context 'when comparison mode is "in_range"' do
                  let(:options) do
                    {
                      comparisonMode: 'in_range',
                      comparisonRangeMin: min,
                      comparisonRangeMax: max,
                    }
                  end

                  context 'when the range is a single value' do
                    let(:min) { 50 }
                    let(:max) { 50 }

                    it 'is a list of groups with that score change' do
                      expect(subject).to eq [6]
                    end
                  end

                  context 'when the range includes all score changes' do
                    let(:min) { 0 }
                    let(:max) { 100 }

                    it 'is a list of all groups' do
                      expect(subject).to eq [2, 3, 5, 6, 7]
                    end
                  end
                end
              end
            end
          end
        end
      end
    end
  end
end
