require 'rails_helper'

RSpec.describe FilterTree::TraitFilter do
  let(:type) { 'trait' }

  let!(:trait) { fixtures.user_trait('bar') }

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

    context 'when validating comparison modes and values' do
      let(:mode) { 'any_value' }
      let(:value) { nil }
      let(:min) { nil }
      let(:max) { nil }
      let(:items) { nil }

      subject do
        described_class.new(
          type: type,
          property: trait.name,
          comparison_mode: mode,
          comparison_items: items,
          comparison_string: value,
          comparison_range_min: min,
          comparison_range_max: max
        )
      end

      context 'when comparison mode is "any_value"' do
        let(:mode) { 'any_value' }
        let(:value) { nil }

        it 'is valid' do
          expect(subject.valid?).to eq true
        end
      end

      context 'when comparison mode is "empty"' do
        let(:mode) { 'empty' }
        let(:value) { nil }

        it 'is valid' do
          expect(subject.valid?).to eq true
        end
      end

      context 'when comparison mode is "contains" and value is nil' do
        let(:mode) { 'contains' }
        let(:value) { nil }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include "Comparison string can't be blank"
        end
      end

      context 'when comparison mode is "contains" and value is present' do
        let(:mode) { 'contains' }
        let(:value) { 'wutang' }

        it 'is valid' do
          expect(subject.valid?).to eq true
        end
      end

      context 'when comparison mode is "begins_with" and value is nil' do
        let(:mode) { 'begins_with' }
        let(:value) { nil }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include "Comparison string can't be blank"
        end
      end

      context 'when comparison mode is "begins_with" and value is present' do
        let(:mode) { 'begins_with' }
        let(:value) { 'wutang' }

        it 'is valid' do
          expect(subject.valid?).to eq true
        end
      end

      context 'when comparison mode is "starts_with" and value is nil' do
        let(:mode) { 'starts_with' }
        let(:value) { nil }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include "Comparison string can't be blank"
        end
      end

      context 'when comparison mode is "starts_with" and value is present' do
        let(:mode) { 'starts_with' }
        let(:value) { 'wutang' }

        it 'is valid' do
          expect(subject.valid?).to eq true
        end
      end

      context 'when comparison mode is "ends_with" and value is nil' do
        let(:mode) { 'ends_with' }
        let(:value) { nil }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include "Comparison string can't be blank"
        end
      end

      context 'when comparison mode is "ends_with" and value is present' do
        let(:mode) { 'ends_with' }
        let(:value) { 'wutang' }

        it 'is valid' do
          expect(subject.valid?).to eq true
        end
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

      context 'when comparison mode is "equals" and value is present' do
        let(:mode) { 'equals' }
        let(:value) { 'wutang' }

        it 'is valid' do
          expect(subject.valid?).to eq true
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

      context 'when comparison mode is "greater_than" and value is present' do
        let(:mode) { 'greater_than' }
        let(:value) { 'wutang' }

        it 'is valid' do
          expect(subject.valid?).to eq true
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

      context 'when comparison mode is "greater_than_or_equal_to" and value is present' do
        let(:mode) { 'greater_than_or_equal_to' }
        let(:value) { 'wutang' }

        it 'is valid' do
          expect(subject.valid?).to eq true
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

      context 'when comparison mode is "less_than" and value is present' do
        let(:mode) { 'less_than' }
        let(:value) { 'wutang' }

        it 'is valid' do
          expect(subject.valid?).to eq true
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

      context 'when comparison mode is "less_than_or_equal_to" and value is present' do
        let(:mode) { 'less_than_or_equal_to' }
        let(:value) { 'wutang' }

        it 'is valid' do
          expect(subject.valid?).to eq true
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

  describe 'matching' do
    subject do
      raise filter.errors.full_messages.join(', ') unless filter.valid?
      prefix = scope == 'user' ? 'user' : 'group'
      connection.query(filter.sql, *filter.args).pluck("#{prefix}_id").uniq.sort
    end

    let(:negate) { false }

    let(:filter) do
      described_class.new(type: type, negate: negate, property: trait.name, timezone: 'UTC', scope: scope, **options)
    end

    let(:options) { {} }

    context 'when matching users' do
      let(:scope) { 'user' }

      let!(:trait) { fixtures.user_trait('foo') }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }

        context 'when no users have the trait' do
          it_behaves_like :no_results

          context 'when negating the match' do
            let(:negate) { true }

            it 'is all users' do
              expect(subject).to eq [1, 2, 3]
            end
          end
        end

        context 'when users have the trait' do
          before do
            user1.traits(foo: 'bar')
            user2.traits(foo: 'BAZ')
          end

          context 'when a comparison mode is omitted' do
            it 'is a list of users with the trait' do
              expect(subject).to eq [1, 2]
            end

            context 'when negating the match' do
              let(:negate) { true }

              it 'is all other users' do
                expect(subject).to eq [3]
              end
            end
          end

          context 'when the comparison mode is "starts_with"' do
            let(:options) do
              {
                comparisonMode: 'starts_with',
                comparisonString: value
              }
            end

            context 'when all user traits start with the value' do
              let(:value) { 'bA' }

              it 'is a list of all users' do
                expect(subject).to eq [1, 2]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [3]
                end
              end
            end

            context 'when some user traits start with the value' do
              let(:value) { 'BAR' }

              it 'is a list of users with a matching trait' do
                expect(subject).to eq [1]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [2, 3]
                end
              end
            end

            context 'when no user traits start with the value' do
              let(:value) { 'bars' }

              it_behaves_like :no_results

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [1, 2, 3]
                end
              end
            end
          end

          context 'when the comparison mode is "begins_with"' do
            let(:options) do
              {
                comparisonMode: 'begins_with',
                comparisonString: value
              }
            end

            context 'when all user traits start with the value' do
              let(:value) { 'bA' }

              it 'is a list of all users' do
                expect(subject).to eq [1, 2]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [3]
                end
              end
            end

            context 'when some user traits start with the value' do
              let(:value) { 'BAR' }

              it 'is a list of users with a matching trait' do
                expect(subject).to eq [1]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [2, 3]
                end
              end
            end

            context 'when no user traits start with the value' do
              let(:value) { 'bars' }

              it_behaves_like :no_results

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [1, 2, 3]
                end
              end
            end
          end

          context 'when the comparison mode is "ends_with"' do
            let(:options) do
              {
                comparisonMode: 'ends_with',
                comparisonString: value
              }
            end

            context 'when some user traits end with the value' do
              let(:value) { 'Az' }

              it 'is a list of users with a matching trait' do
                expect(subject).to eq [2]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [1, 3]
                end
              end
            end

            context 'when no user traits end with the value' do
              let(:value) { 'foobaz' }

              it_behaves_like :no_results

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [1, 2, 3]
                end
              end
            end
          end

          context 'when the comparison mode is "contains"' do
            let(:options) do
              {
                comparisonMode: 'contains',
                comparisonString: value
              }
            end

            context 'when all user traits contain the value' do
              let(:value) { 'A' }

              it 'is a list of all users' do
                expect(subject).to eq [1, 2]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [3]
                end
              end
            end

            context 'when some user traits contain the value' do
              let(:value) { 'BAR' }

              it 'is a list of users with a matching trait' do
                expect(subject).to eq [1]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [2, 3]
                end
              end
            end

            context 'when no user traits contain the value' do
              let(:value) { 'bars' }

              it_behaves_like :no_results

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [1, 2, 3]
                end
              end
            end
          end

          context 'when the comparison mode is "equals"' do
            let(:options) do
              {
                comparisonMode: 'equals',
                comparisonString: value
              }
            end

            context 'when some user traits equal the value' do
              let(:value) { 'baz' }

              it 'is a list of users with a matching trait' do
                expect(subject).to eq [2]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other users' do
                  expect(subject).to eq [1, 3]
                end
              end
            end

            context 'when no user traits equal the value' do
              let(:value) { 'foobaz' }

              it_behaves_like :no_results
            end
          end

          context 'when using numeric traits' do
            before do
              user1.traits(foo: '3')
              user2.traits(foo: '10')
            end

            context 'when the comparison mode is "in_range"' do
              let(:options) do
                {
                  comparisonMode: 'in_range',
                  comparisonRangeMin: min,
                  comparisonRangeMax: max
                }
              end

              context 'when all user traits are in the range' do
                let(:min) { 1 }
                let(:max) { 10 }

                it 'is a list of all users' do
                  expect(subject).to eq [1, 2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [3]
                  end
                end
              end

              context 'when some user traits are in the range' do
                let(:min) { 3 }
                let(:max) { 3 }

                it 'is a list of users with a matching trait' do
                  expect(subject).to eq [1]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [2, 3]
                  end
                end

                context 'when a lexicographic comparison would give incorrect results' do
                  let(:min) { 2 }
                  let(:max) { 4 }

                  it 'is a list of users with a matching trait' do
                    expect(subject).to eq [1]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other users' do
                      expect(subject).to eq [2, 3]
                    end
                  end
                end
              end

              context 'when no user traits are in the range' do
                let(:min) { 20 }
                let(:max) { 10000 }

                it_behaves_like :no_results

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [1, 2, 3]
                  end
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

              context 'when all user traits are greater than' do
                let(:value) { '2' }

                it 'is a list of all users' do
                  expect(subject).to eq [1, 2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [3]
                  end
                end
              end

              context 'when some user traits are greater than' do
                let(:value) { '4' }

                it 'is a list of users with a matching trait' do
                  expect(subject).to eq [2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [1, 3]
                  end
                end
              end

              context 'when no user traits are greater than' do
                let(:value) { '10' }

                it_behaves_like :no_results

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [1, 2, 3]
                  end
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

              context 'when all user traits are greater than or equal to' do
                let(:value) { '1' }

                it 'is a list of all users' do
                  expect(subject).to eq [1, 2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [3]
                  end
                end
              end

              context 'when some user traits are greater than or equal to' do
                let(:value) { '5' }

                it 'is a list of users with a matching trait' do
                  expect(subject).to eq [2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [1, 3]
                  end
                end
              end

              context 'when no user traits are greater than or equal to' do
                let(:value) { '11' }

                it_behaves_like :no_results

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [1, 2, 3]
                  end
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

              context 'when all user traits are less than' do
                let(:value) { '11' }

                it 'is a list of all users' do
                  expect(subject).to eq [1, 2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [3]
                  end
                end
              end

              context 'when some user traits are less than' do
                let(:value) { '4' }

                it 'is a list of users with a matching trait' do
                  expect(subject).to eq [1]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [2, 3]
                  end
                end
              end

              context 'when no user traits are less' do
                let(:value) { '1' }

                it_behaves_like :no_results

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [1, 2, 3]
                  end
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

              context 'when all user traits are less than or equal to' do
                let(:value) { '10' }

                it 'is a list of all users' do
                  expect(subject).to eq [1, 2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [3]
                  end
                end
              end

              context 'when some user traits are less than or equal to' do
                let(:value) { '3' }

                it 'is a list of users with a matching trait' do
                  expect(subject).to eq [1]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [2, 3]
                  end
                end
              end

              context 'when no user traits are less than or equal to' do
                let(:value) { '0' }

                it_behaves_like :no_results

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [1, 2, 3]
                  end
                end
              end
            end
          end
        end
      end
    end

    context 'when matching groups' do
      let(:scope) { 'account' }

      let!(:trait) { fixtures.group_trait('foo') }

      context 'when there are no groups' do
        it_behaves_like :no_results
      end

      context 'when there are groups' do
        let!(:group1) { fixtures.group('123', id = 1) }
        let!(:group2) { fixtures.group('456', id = 2) }
        let!(:group3) { fixtures.group('789', id = 3) }

        context 'when no groups have the trait' do
          it_behaves_like :no_results

          context 'when negating the match' do
            let(:negate) { true }

            it 'is all groups' do
              expect(subject).to eq [1, 2, 3]
            end
          end
        end

        context 'when groups have the trait' do
          before do
            group1.traits(foo: 'bar')
            group2.traits(foo: 'BAZ')
          end

          context 'when a comparison mode is omitted' do
            it 'is a list of groups with the trait' do
              expect(subject).to eq [1, 2]
            end

            context 'when negating the match' do
              let(:negate) { true }

              it 'is all other groups' do
                expect(subject).to eq [3]
              end
            end
          end

          context 'when the comparison mode is "starts_with"' do
            let(:options) do
              {
                comparisonMode: 'starts_with',
                comparisonString: value
              }
            end

            context 'when all group traits start with the value' do
              let(:value) { 'bA' }

              it 'is a list of all groups' do
                expect(subject).to eq [1, 2]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other groups' do
                  expect(subject).to eq [3]
                end
              end
            end

            context 'when some group traits start with the value' do
              let(:value) { 'BAR' }

              it 'is a list of groups with a matching trait' do
                expect(subject).to eq [1]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other groups' do
                  expect(subject).to eq [2, 3]
                end
              end
            end

            context 'when no group traits start with the value' do
              let(:value) { 'bars' }

              it_behaves_like :no_results

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other groups' do
                  expect(subject).to eq [1, 2, 3]
                end
              end
            end
          end

          context 'when the comparison mode is "begins_with"' do
            let(:options) do
              {
                comparisonMode: 'begins_with',
                comparisonString: value
              }
            end

            context 'when all group traits start with the value' do
              let(:value) { 'bA' }

              it 'is a list of all groups' do
                expect(subject).to eq [1, 2]
              end
            end

            context 'when some group traits start with the value' do
              let(:value) { 'BAR' }

              it 'is a list of groups with a matching trait' do
                expect(subject).to eq [1]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all other groups' do
                  expect(subject).to eq [2, 3]
                end
              end
            end

            context 'when no group traits start with the value' do
              let(:value) { 'bars' }

              it_behaves_like :no_results
            end
          end

          context 'when the comparison mode is "ends_with"' do
            let(:options) do
              {
                comparisonMode: 'ends_with',
                comparisonString: value
              }
            end

            context 'when some group traits end with the value' do
              let(:value) { 'Az' }

              it 'is a list of groups with a matching trait' do
                expect(subject).to eq [2]
              end
            end

            context 'when no group traits end with the value' do
              let(:value) { 'foobaz' }

              it_behaves_like :no_results
            end
          end

          context 'when the comparison mode is "contains"' do
            let(:options) do
              {
                comparisonMode: 'contains',
                comparisonString: value
              }
            end

            context 'when all group traits contain the value' do
              let(:value) { 'A' }

              it 'is a list of all groups' do
                expect(subject).to eq [1, 2]
              end
            end

            context 'when some group traits contain the value' do
              let(:value) { 'BAR' }

              it 'is a list of groups with a matching trait' do
                expect(subject).to eq [1]
              end
            end

            context 'when no group traits contain the value' do
              let(:value) { 'bars' }

              it_behaves_like :no_results
            end
          end

          context 'when the comparison mode is "equals"' do
            let(:options) do
              {
                comparisonMode: 'equals',
                comparisonString: value
              }
            end

            context 'when some group traits equal the value' do
              let(:value) { 'baz' }

              it 'is a list of groups with a matching trait' do
                expect(subject).to eq [2]
              end
            end

            context 'when no group traits equal the value' do
              let(:value) { 'foobaz' }

              it_behaves_like :no_results
            end
          end

          context 'when using numeric traits' do
            before do
              group1.traits(foo: '3')
              group2.traits(foo: '1')
            end

            context 'when the comparison mode is "in_range"' do
              let(:options) do
                {
                  comparisonMode: 'in_range',
                  comparisonRangeMin: min,
                  comparisonRangeMax: max
                }
              end

              context 'when all group traits are in the range' do
                let(:min) { 1 }
                let(:max) { 3 }

                it 'is a list of all groups' do
                  expect(subject).to eq [1, 2]
                end
              end

              context 'when some group traits are in the range' do
                let(:min) { 1 }
                let(:max) { 1 }

                it 'is a list of groups with a matching trait' do
                  expect(subject).to eq [2]
                end
              end

              context 'when no group traits are in the range' do
                let(:min) { 4 }
                let(:max) { 10000 }

                it_behaves_like :no_results
              end
            end

            context 'when the comparison mode is "greater_than"' do
              let(:options) do
                {
                  comparisonMode: 'greater_than',
                  comparisonString: value
                }
              end

              context 'when all group traits are greater than' do
                let(:value) { '0' }

                it 'is a list of all groups' do
                  expect(subject).to eq [1, 2]
                end
              end

              context 'when some group traits are greater than' do
                let(:value) { '1' }

                it 'is a list of groups with a matching trait' do
                  expect(subject).to eq [1]
                end
              end

              context 'when no group traits are greater than' do
                let(:value) { '3' }

                it_behaves_like :no_results
              end
            end

            context 'when the comparison mode is "greater_than_or_equal_to"' do
              let(:options) do
                {
                  comparisonMode: 'greater_than_or_equal_to',
                  comparisonString: value
                }
              end

              context 'when all group traits are greater than or equal to' do
                let(:value) { '1' }

                it 'is a list of all groups' do
                  expect(subject).to eq [1, 2]
                end
              end

              context 'when some group traits are greater than or equal to' do
                let(:value) { '3' }

                it 'is a list of groups with a matching trait' do
                  expect(subject).to eq [1]
                end
              end

              context 'when no group traits are greater than or equal to' do
                let(:value) { '4' }

                it_behaves_like :no_results
              end
            end

            context 'when the comparison mode is "less_than"' do
              let(:options) do
                {
                  comparisonMode: 'less_than',
                  comparisonString: value
                }
              end

              context 'when all group traits are less than' do
                let(:value) { '4' }

                it 'is a list of all groups' do
                  expect(subject).to eq [1, 2]
                end
              end

              context 'when some group traits are less than' do
                let(:value) { '2' }

                it 'is a list of groups with a matching trait' do
                  expect(subject).to eq [2]
                end
              end

              context 'when no group traits are less' do
                let(:value) { '1' }

                it_behaves_like :no_results
              end
            end

            context 'when the comparison mode is "less_than_or_equal_to"' do
              let(:options) do
                {
                  comparisonMode: 'less_than_or_equal_to',
                  comparisonString: value
                }
              end

              context 'when all group traits are less than or equal to' do
                let(:value) { '3' }

                it 'is a list of all groups' do
                  expect(subject).to eq [1, 2]
                end
              end

              context 'when some group traits are less than or equal to' do
                let(:value) { '1' }

                it 'is a list of groups with a matching trait' do
                  expect(subject).to eq [2]
                end
              end

              context 'when no group traits are less than or equal to' do
                let(:value) { '0' }

                it_behaves_like :no_results
              end
            end
          end
        end
      end
    end
  end
end
