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

        expect(subject.errors.full_messages).to include 'Comparison mode must be one of "any_value", "empty", "contains", "starts_with", "begins_with", "ends_with", "equals", "greater_than", "less_than", "greater_than_or_equal_to", "less_than_or_equal_to", "in_range"'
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

  describe 'matching' do
    let(:lookback) { 7 }

    let!(:visited_site) { fixtures.event('visited site') }

    let(:score) { create(:score, lookback: lookback) }

    let(:options) { {} }

    let(:filter) do
      described_class.new(type: 'count', db: db, score_id: score.id, scope: 'account', ambit: ambit, timezone: 'UTC', **options)
    end

    subject do
      raise filter.errors.full_messages.join(', ') unless filter.valid?
      db.query(filter.sql, *filter.args).pluck('group_id').uniq.sort
    end

    context 'when counting total users' do
      let(:ambit) { 'total' }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123') }
        let!(:user2) { fixtures.user('456') }
        let!(:user3) { fixtures.user('789') }
        let!(:user4) { fixtures.user('000') }

        context 'when the users do not belong to a group' do
          it_behaves_like :no_results
        end

        context 'when the users belong to groups' do
          let!(:group1) { fixtures.group('acme', id = 1).users(user1, user2) }
          let!(:group2) { fixtures.group('abc', id = 2).users(user3) }
          let!(:group3) { fixtures.group('xyz', id = 3) }

          context 'when the users are not part of the profile' do
            context 'when matching groups with no users' do
              let(:options) { {comparisonMode: 'equals', comparisonString: 0} }

              it 'is a list of all groups' do
                expect(subject).to eq [1, 2, 3]
              end
            end
          end

          context 'when the users are part of the profile' do
            before { fixtures.profile(score.id).users(user1, user2, user3, user4) }

            context 'when comparison mode is omitted' do
              it 'is all groups' do
                expect(subject).to eq [1, 2, 3]
              end
            end

            context 'when the comparison mode is "equals"' do
              let(:options) do
                {
                  comparisonMode: 'equals',
                  comparisonString: value
                }
              end

              context 'when the value is zero' do
                let(:value) { 0 }

                it 'is a list of groups with no users' do
                  expect(subject).to eq [3]
                end

                context 'when the blacklist fully eliminates users from a group' do
                  before { user3.blacklist }

                  it 'is a list of groups with no (non-blacklisted) users' do
                    expect(subject).to eq [2, 3]
                  end
                end
              end

              context 'when the value is one' do
                let(:value) { 1 }

                it 'is a list of groups with one user' do
                  expect(subject).to eq [2]
                end

                context 'when a user is blacklisted' do
                  before { user2.blacklist }

                  it 'is a list of groups with one (non-blacklisted) user' do
                    expect(subject).to eq [1, 2]
                  end
                end
              end

              context 'when the value is two' do
                let(:value) { 2 }

                it 'is a list of groups with two users' do
                  expect(subject).to eq [1]
                end
              end
            end

            context 'when the comparison mode is "greater_than"' do
              let(:options) do
                {
                  comparisonMode: 'greater_than',
                  comparisonString: value
                }
              end

              context 'when the value is zero' do
                let(:value) { 0 }

                it 'is a list of groups with more than zero users' do
                  expect(subject).to eq [1, 2]
                end
              end

              context 'when the value is one' do
                let(:value) { 1 }

                it 'is a list of groups with more than one user' do
                  expect(subject).to eq [1]
                end
              end

              context 'when the value is two' do
                let(:value) { 2 }

                it 'is a list of groups with more than two users' do
                  expect(subject).to be_empty
                end
              end
            end

            context 'when the comparison mode is "less_than"' do
              let(:options) do
                {
                  comparisonMode: 'less_than',
                  comparisonString: value
                }
              end

              context 'when the value is zero' do
                let(:value) { 0 }

                it 'is a list of groups with less than zero users' do
                  expect(subject).to be_empty
                end
              end

              context 'when the value is one' do
                let(:value) { 1 }

                it 'is a list of groups with less than one user' do
                  expect(subject).to eq [3]
                end
              end

              context 'when the value is two' do
                let(:value) { 2 }

                it 'is a list of groups with less than two users' do
                  expect(subject).to eq [2, 3]
                end
              end
            end

            context 'when the comparison mode is "greater_than_or_equal_to"' do
              let(:options) do
                {
                  comparisonMode: 'greater_than_or_equal_to',
                  comparisonString: value
                }
              end

              context 'when the value is zero' do
                let(:value) { 0 }

                it 'is a list of groups with >= zero users' do
                  expect(subject).to eq [1, 2, 3]
                end
              end

              context 'when the value is one' do
                let(:value) { 1 }

                it 'is a list of groups with >= one user' do
                  expect(subject).to eq [1, 2]
                end
              end

              context 'when the value is two' do
                let(:value) { 2 }

                it 'is a list of groups with >= two users' do
                  expect(subject).to eq [1]
                end
              end
            end

            context 'when the comparison mode is "less_than_or_equal_to"' do
              let(:options) do
                {
                  comparisonMode: 'less_than_or_equal_to',
                  comparisonString: value
                }
              end

              context 'when the value is zero' do
                let(:value) { 0 }

                it 'is a list of groups with <= zero users' do
                  expect(subject).to eq [3]
                end
              end

              context 'when the value is one' do
                let(:value) { 1 }

                it 'is a list of groups with <= one user' do
                  expect(subject).to eq [2, 3]
                end
              end

              context 'when the value is two' do
                let(:value) { 2 }

                it 'is a list of groups with <= two users' do
                  expect(subject).to eq [1, 2, 3]
                end
              end
            end

            context 'when the comparison mode is "in_range"' do
              let(:options) do
                {
                  comparisonMode: 'in_range',
                  comparisonRangeMin: min,
                  comparisonRangeMax: max
                }
              end

              context 'when the range includes zero' do
                let(:min) { 0 }
                let(:max) { 1 }

                it 'is a list of groups with zero or one user' do
                  expect(subject).to eq [2, 3]
                end
              end

              context 'when the range is one value' do
                let(:min) { 1 }
                let(:max) { 1 }

                it 'is a list of groups with one user' do
                  expect(subject).to eq [2]
                end
              end

              context 'when the range does not include zero' do
                let(:min) { 1 }
                let(:max) { 2 }

                it 'is a list of groups with one or two users' do
                  expect(subject).to eq [1, 2]
                end
              end
            end
          end
        end
      end
    end

    context 'when counting active users' do
      let(:ambit) { 'active' }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123') }
        let!(:user2) { fixtures.user('456') }
        let!(:user3) { fixtures.user('789') }
        let!(:user4) { fixtures.user('000') }

        context 'when the users do not belong to a group' do
          it_behaves_like :no_results
        end

        context 'when the users belong to groups' do
          let!(:group1) { fixtures.group('acme', id = 1).users(user1, user2) }
          let!(:group2) { fixtures.group('abc', id = 2).users(user3) }
          let!(:group3) { fixtures.group('xyz', id = 3).users(user4) }
          let!(:group4) { fixtures.group('lol', id = 4) }

          context 'when the users are not part of the profile' do
            context 'when matching groups with no active users' do
              let(:options) { {comparisonMode: 'equals', comparisonString: 0} }

              it 'is a list of all groups' do
                expect(subject).to eq [1, 2, 3, 4]
              end
            end
          end

          context 'when the users are part of the profile' do
            before do
              fixtures
                .profile(score.id)
                .weights({ visited_site => 10 })
                .users(user1, user2, user3, user4)
            end

            context 'when the users were inactive in the lookback period' do
              context 'when matching groups with no active users' do
                let(:options) { {comparisonMode: 'equals', comparisonString: 0} }

                it 'is a list of all groups' do
                  expect(subject).to eq [1, 2, 3, 4]
                end
              end
            end

            context 'when the users were active in the lookback period' do
              before do
                # group1
                user1
                  .events_by_day({ visited_site => [-1, -3, -7] })
                  .score(score.id, raw_score: 2000, score: 0.75)

                user2
                  .events_by_day({ visited_site => 0 }) # no score, but did a scored event today so considered active

                # group2
                user3
                  .events_by_day({ visited_site => [-1] })
                  .score(score.id, raw_score: 2000, score: 0.75)

                # group3
                user4
                  .events_by_day({ visited_site => -30, 'signed up' => -1 })

                # group4 has no users
              end

              context 'when comparison mode is omitted' do
                it 'is all groups' do
                  expect(subject).to eq [1, 2, 3, 4]
                end
              end

              context 'when the comparison mode is "equals"' do
                let(:options) do
                  {
                    comparisonMode: 'equals',
                    comparisonString: value
                  }
                end

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is a list of groups with no active users' do
                    expect(subject).to eq [3, 4]
                  end

                  context 'when a group has all of its users blacklisted' do
                    before { user3.blacklist }

                    it 'is omitted' do
                      expect(subject).to eq [2, 3, 4]
                    end
                  end
                end

                context 'when the value is one' do
                  let(:value) { 1 }

                  it 'is a list of groups with one active users' do
                    expect(subject).to eq [2]
                  end

                  context 'when a user is blacklisted' do
                    before { user2.blacklist }

                    it 'is omitted' do
                      expect(subject).to eq [1, 2]
                    end
                  end
                end

                context 'when the value is two' do
                  let(:value) { 2 }

                  it 'is a list of groups with two active users' do
                    expect(subject).to eq [1]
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
