require 'rails_helper'

RSpec.describe FilterTree::ScoreFilter do
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let(:score) { create(:score, product: product) }
  let(:type) { 'score' }
  let(:comparison_mode) { 'greater_than' }

  before { fixtures.event('visited site') }

  it_behaves_like :filters

  describe 'validations' do
    let(:type) { 'score' }
    let(:score_id) { score.id }

    subject { described_class.new(type: type, scoreId: score_id, comparisonMode: comparison_mode, negate: false, profile_id: score_id, db: db, timezone: 'UTC') }

    context 'when type is score' do
      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when type is not score' do
      let(:type) { 'donuts' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end

    context 'when score_id is absent' do
      let(:score_id) { nil }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Score can't be blank"
      end
    end
  end

  describe '#to_h' do
    subject do
      described_class.new(
        db: db,
        timezone: 'UTC',
        type: 'score',
        negate: false,
        score_id: 1,
        comparison_mode: 'greater_than',
        comparison_string: '10',
        comparison_range_min: 1,
        comparison_range_max: 10,
        date_range: {
          type: 'preset',
          preset: 'ever'
        }
      )
    end

    it 'returns a hash with all the appropriate properties' do
      expect(subject.to_h.deep_symbolize_keys).to eq(
        type: 'score',
        negate: false,
        scoreId: 1,
        comparisonMode: 'greater_than',
        comparisonString: '10',
        comparisonRangeMin: 1,
        comparisonRangeMax: 10,
        dateRange: {
          type: 'preset',
          preset: 'ever'
        }
      )
    end
  end

  describe 'matching' do
    let(:profile) { fixtures.profile(1) }

    subject do
      raise filter.errors.full_messages.join(', ') unless filter.valid?
      prefix = scope == 'user' ? 'user' : 'group'
      db.query(filter.to_sql).pluck("#{prefix}_id").uniq.sort
    end

    let(:filter) do
      described_class.new(type: 'score', db: db, timezone: 'UTC', profile_id: profile.id, scope: scope, **options)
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
        let!(:user5) { fixtures.user('012', id = 5) }

        context 'when the users are not part of the profile' do
          it_behaves_like :no_results
        end

        context 'when the users are part of the profile' do
          before { profile.users(user1, user2, user3, user4) }

          context 'when the users have no score' do
            it_behaves_like :no_results
          end

          context 'when the users have a score' do
            before do
              user1.score(profile.id, raw_score: 1200, score: 0.5)
              user2.score(profile.id, raw_score: 1200, score: 0.75)

              # explicit score of zero:
              user3.score(profile.id, raw_score: 0, score: 0.0)

              # user4 and user5 have an implicit score of zero (no row in user_calculations)
            end

            it 'is a list of users that have a score > 0' do
              expect(subject).to eq [1, 2]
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
                  # FIXME: user3 and user4 should be included. user5 should not because it isn't part of the profile
                  expect(subject).to be_empty
                end
              end

              context 'when the value is 50' do
                let(:value) { 50 }

                it 'is a list of users with a score of 50' do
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

                it 'is a list of users with score greater than zero' do
                  expect(subject).to eq [1, 2]
                end
              end

              context 'when the value is 50' do
                let(:value) { 50 }

                it 'is a list of users with score greater than 50' do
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

                it 'is a list of users with score greater than or equal to zero' do
                  # FIXME: this should include user3 and user4
                  expect(subject).to eq [1, 2]
                end
              end

              context 'when the value is 50' do
                let(:value) { 50 }

                it 'is a list of users with score greater than or equal to 50' do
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

                it 'is a list of users with score less than 50' do
                  # FIXME: this should include user3 and user4
                  expect(subject).to be_empty
                end
              end

              context 'when the value is 100' do
                let(:value) { 100 }

                it 'is a list of users with score less than 100' do
                  # FIXME: this should include user3 and user4
                  expect(subject).to eq [1, 2]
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

                it 'is empty' do
                  # FIXME: this should include user3 and user4
                  expect(subject).to be_empty
                end
              end

              context 'when the value is 50' do
                let(:value) { 50 }

                it 'is a list of users with score less than or equal to 50' do
                  # FIXME: this should include user3 and user4
                  expect(subject).to eq [1]
                end
              end

              context 'when the value is 100' do
                let(:value) { 100 }

                it 'is a list of users with score less than or equal to 100' do
                  # FIXME: this should include user3 and user4
                  expect(subject).to eq [1, 2]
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

                it 'is a list of users with that score' do
                  expect(subject).to eq [1]
                end
              end

              context 'when the range includes all scores' do
                let(:min) { 0 }
                let(:max) { 100 }

                it 'is a list of all users' do
                  # FIXME: this should include user3 and user4
                  expect(subject).to eq [1, 2]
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

        let!(:group1) { fixtures.group('acme', id = 1) }
        let!(:group2) { fixtures.group('abc', id = 2) }
        let!(:group3) { fixtures.group('xyz', id = 3) }
        let!(:group4) { fixtures.group('foobar', id = 4) }
        let!(:group5) { fixtures.group('nah', id = 5) }

        context 'when the users are not part of a group' do
          it_behaves_like :no_results
        end

        context 'when the users are part of the group' do
          before do
            group1.users(user1, user2, user3)
            group2.users(user4)
            group3.users(user5)
            group4.users(user6, user7)
          end

          context 'when the users are not part of the profile' do
            it_behaves_like :no_results
          end

          context 'when the users are part of the profile' do
            before { profile.users(user1, user2, user3, user4, user5, user6) }

            context 'when the users have no score' do
              it_behaves_like :no_results
            end

            context 'when the users have a score' do
              before do
                # group1:
                user1.score(profile.id, raw_score: 1200, score: 0.25)
                user2.score(profile.id, raw_score: 1200, score: 0.75)
                # user3 has implicit score of zero

                # group2 (explicit score of zero):
                user4.score(profile.id, raw_score: 0, score: 0.0)

                # group3 (implicit score of zero)
                # user5 has implicit score of zero

                # group4:
                user6.score(profile.id, raw_score: 23, score: 0.75)
                # user7 has implicit score of zero, and isn't part of the scoring profile

                # group5 has no users
              end

              it 'is a list of groups that have a score > 0' do
                expect(subject).to eq [1, 4]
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
                    # FIXME: group2, group3, and group5 should be included
                    expect(subject).to be_empty
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of groups with a score of 50' do
                    expect(subject).to eq [1]
                  end

                  context 'when a user is blacklisted' do
                    before { user1.blacklist }

                    it 'is omitted' do
                      expect(subject).to be_empty
                    end

                    context 'when the value changes' do
                      let(:value) { 75 }

                      it 'is a list of groups with a score of 75' do
                        expect(subject).to eq [1, 4]
                      end
                    end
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

                  it 'is a list of groups with score greater than zero' do
                    expect(subject).to eq [1, 4]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of groups with score greater than 50' do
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

                  it 'is a list of groups with score greater than or equal to zero' do
                    # FIXME: group2, group3, and group5 should be included
                    expect(subject).to eq [1, 4]
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of groups with score greater than or equal to 50' do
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

                  it 'is a list of groups with score less than 50' do
                    # FIXME: group2, group3, and group5 should be included
                    expect(subject).to be_empty
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is a list of groups with score less than 100' do
                    # FIXME: group2, group3, and group5 should be included
                    expect(subject).to eq [1, 4]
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

                  it 'is empty' do
                    # FIXME: group2, group3, and group5 should be included
                    expect(subject).to be_empty
                  end
                end

                context 'when the value is 50' do
                  let(:value) { 50 }

                  it 'is a list of groups with score less than or equal to 50' do
                    # FIXME: group2, group3, and group5 should be included
                    expect(subject).to eq [1]
                  end
                end

                context 'when the value is 100' do
                  let(:value) { 100 }

                  it 'is a list of groups with score less than or equal to 100' do
                    # FIXME: group2, group3, and group5 should be included
                    expect(subject).to eq [1, 4]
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

                  it 'is a list of groups with that score' do
                    expect(subject).to eq [1]
                  end
                end

                context 'when the range includes all scores' do
                  let(:min) { 0 }
                  let(:max) { 100 }

                  it 'is a list of all groups' do
                    # FIXME: group2, group3, and group5 should be included
                    expect(subject).to eq [1, 4]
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
