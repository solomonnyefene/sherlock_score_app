require 'rails_helper'

RSpec.describe FilterTree::GroupTraitFilter do
  context 'it behaves similar to a particle filter' do
    let(:type) { 'group_trait' }

    let!(:trait) { fixtures.group_trait('bar') }
    let(:trait_index) { trait.id }

    it_behaves_like :filters

    describe 'validations' do
      context 'when type is not one of "event", "property", "group_trait", "score", "score_trend"' do
        subject { described_class.new(type: 'wutang', db: db, timezone: 'UTC') }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include 'Type must be one of "event", "property", "group_trait", "score", "score_trend", "count"'
        end
      end

      context 'when scope is not "user"' do
        subject { described_class.new(type: 'group_trait', property: trait_index, db: db, timezone: 'UTC', scope: 'account') }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'includes a descriptive error message' do
          subject.valid?

          expect(subject.errors.full_messages).to include 'Scope must be "user"'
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

      context 'when validating comparison modes and values' do
        let(:mode) { 'any_value' }
        let(:value) { nil }
        let(:min) { nil }
        let(:max) { nil }
        let(:items) { nil }

        subject do
          described_class.new(
            db: db,
            type: type,
            property: trait_index,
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

    describe '#trait' do
      subject { described_class.new(property: trait_index, db: db) }

      it 'is the trait ID' do
        expect(subject.trait).to eq trait_index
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
      subject { described_class.new(type: type, db: db) }

      it 'includes the negate value' do
        expect(subject.to_h[:negate]).to eq false
      end

      context 'when a trait is an ID' do
        subject { described_class.new(scope: 'account', property: trait_index, db: db) }

        it 'translates to the trait name' do
          expect(subject.to_h[:property]).to eq 'bar'
        end

        context 'when a trait is a name' do
          subject { described_class.new(scope: 'account', property: 'bar', db: db) }

          it 'returns the trait name' do
            expect(subject.to_h[:property]).to eq 'bar'
          end
        end
      end

      context 'when a trait value is not provided' do
        it 'excludes the trait value' do
          expect(subject.to_h).to_not have_key :property
        end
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

  describe 'matching' do
    subject do
      raise filter.errors.full_messages.join(', ') unless filter.valid?
      db.query(filter.to_sql).to_a.map { |row| row['user_id'] }.uniq.sort
    end

    let(:filter) do
      described_class.new(type: 'group_trait', property: trait.id, negate: negate, db: db, timezone: 'UTC', **options)
    end

    let(:negate) { false }

    let(:options) { {} }

    context 'when matching users' do
      let!(:trait) { fixtures.group_trait('foo') }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }
        let!(:user4) { fixtures.user('000', id = 4) }

        before do
          # throw in a user trait with the same name and ID to make sure we're matching group traits only
          fixtures.user_trait('foo', id = trait.id)
          user1.traits(foo: 'bar')
          user2.traits(foo: 'bar')
          user3.traits(foo: 'bar')
          user4.traits(foo: 'bar')
        end

        context 'when there are no groups' do
          it_behaves_like :no_results
        end

        context 'when there are groups' do
          let!(:group1) { fixtures.group('acme') }
          let!(:group2) { fixtures.group('xyz') }

          context 'when the groups have no users' do
            it_behaves_like :no_results

            context 'when negating the match' do
              let(:negate) { true }

              it 'is all groups' do
                expect(subject).to eq [1, 2, 3, 4]
              end
            end
          end

          context 'when the groups have users' do
            before do
              group1.users(user1, user2)
              group2.users(user3)
            end

            context 'when no groups have the trait' do
              it_behaves_like :no_results

              context 'when negating the match' do
                let(:negate) { true }

                it 'is all groups' do
                  expect(subject).to eq [1, 2, 3, 4]
                end
              end
            end

            context 'when groups have the trait' do
              before do
                group1.traits(foo: 'bar')
                group2.traits(foo: 'BAZ')
              end

              context 'when a comparison mode is omitted' do
                it 'is a list of users in a group with the trait' do
                  expect(subject).to eq [1, 2, 3]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other groups' do
                    expect(subject).to eq [4]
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

                  it 'is a list of users in matching groups' do
                    expect(subject).to eq [1, 2, 3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [4]
                    end
                  end
                end

                context 'when some group traits start with the value' do
                  let(:value) { 'BAR' }

                  it 'is a list of users in a group with a matching trait' do
                    expect(subject).to eq [1, 2]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [3, 4]
                    end
                  end
                end

                context 'when no group traits start with the value' do
                  let(:value) { 'bars' }

                  it_behaves_like :no_results

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [1, 2, 3, 4]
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

                  it 'is a list of users in matching groups' do
                    expect(subject).to eq [1, 2, 3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [4]
                    end
                  end
                end

                context 'when some group traits start with the value' do
                  let(:value) { 'BAR' }

                  it 'is a list of users in a group with a matching trait' do
                    expect(subject).to eq [1, 2]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [3, 4]
                    end
                  end
                end

                context 'when no group traits start with the value' do
                  let(:value) { 'bars' }

                  it_behaves_like :no_results

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [1, 2, 3, 4]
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

                context 'when some group traits end with the value' do
                  let(:value) { 'Az' }

                  it 'is a list of users in a group with a matching trait' do
                    expect(subject).to eq [3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [1, 2, 4]
                    end
                  end
                end

                context 'when no group traits end with the value' do
                  let(:value) { 'foobaz' }

                  it_behaves_like :no_results

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [1, 2, 3, 4]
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

                context 'when all group traits contain the value' do
                  let(:value) { 'A' }

                  it 'is a list of users in matching groups' do
                    expect(subject).to eq [1, 2, 3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [4]
                    end
                  end
                end

                context 'when some group traits contain the value' do
                  let(:value) { 'BAR' }

                  it 'is a list of users in a group with a matching trait' do
                    expect(subject).to eq [1, 2]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [3, 4]
                    end
                  end
                end

                context 'when no group traits contain the value' do
                  let(:value) { 'bars' }

                  it_behaves_like :no_results

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [1, 2, 3, 4]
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

                context 'when some group traits equal the value' do
                  let(:value) { 'baz' }

                  it 'is a list of users in a group with a matching trait' do
                    expect(subject).to eq [3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [1, 2, 4]
                    end
                  end
                end

                context 'when no group traits equal the value' do
                  let(:value) { 'foobaz' }

                  it_behaves_like :no_results

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is all other groups' do
                      expect(subject).to eq [1, 2, 3, 4]
                    end
                  end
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

                    it 'is a list of all users' do
                      expect(subject).to eq [1, 2, 3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [4]
                      end
                    end
                  end

                  context 'when some group traits are in the range' do
                    let(:min) { 1 }
                    let(:max) { 1 }

                    it 'is a list of users in a group with a matching trait' do
                      expect(subject).to eq [3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [1, 2, 4]
                      end
                    end
                  end

                  context 'when no group traits are in the range' do
                    let(:min) { 4 }
                    let(:max) { 10000 }

                    it_behaves_like :no_results

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [1, 2, 3, 4]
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

                  context 'when all group traits are greater than' do
                    let(:value) { '0' }

                    it 'is a list of all users' do
                      expect(subject).to eq [1, 2, 3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [4]
                      end
                    end
                  end

                  context 'when some group traits are greater than' do
                    let(:value) { '1' }

                    it 'is a list of users in a group with a matching trait' do
                      expect(subject).to eq [1, 2]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [3, 4]
                      end
                    end
                  end

                  context 'when no group traits are greater than' do
                    let(:value) { '3' }

                    it_behaves_like :no_results

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [1, 2, 3, 4]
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

                  context 'when all group traits are greater than or equal to' do
                    let(:value) { '1' }

                    it 'is a list of all users' do
                      expect(subject).to eq [1, 2, 3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [4]
                      end
                    end
                  end

                  context 'when some group traits are greater than or equal to' do
                    let(:value) { '3' }

                    it 'is a list of users in a group with a matching trait' do
                      expect(subject).to eq [1, 2]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [3, 4]
                      end
                    end
                  end

                  context 'when no group traits are greater than or equal to' do
                    let(:value) { '4' }

                    it_behaves_like :no_results

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [1, 2, 3, 4]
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

                  context 'when all group traits are less than' do
                    let(:value) { '4' }

                    it 'is a list of all users' do
                      expect(subject).to eq [1, 2, 3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [4]
                      end
                    end
                  end

                  context 'when some group traits are less than' do
                    let(:value) { '2' }

                    it 'is a list of users in a group with a matching trait' do
                      expect(subject).to eq [3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [1, 2, 4]
                      end
                    end
                  end

                  context 'when no group traits are less' do
                    let(:value) { '1' }

                    it_behaves_like :no_results

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [1, 2, 3, 4]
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

                  context 'when all group traits are less than or equal to' do
                    let(:value) { '3' }

                    it 'is a list of all users' do
                      expect(subject).to eq [1, 2, 3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [4]
                      end
                    end
                  end

                  context 'when some group traits are less than or equal to' do
                    let(:value) { '1' }

                    it 'is a list of users in a group with a matching trait' do
                      expect(subject).to eq [3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [1, 2, 4]
                      end
                    end
                  end

                  context 'when no group traits are less than or equal to' do
                    let(:value) { '0' }

                    it_behaves_like :no_results

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [1, 2, 3, 4]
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
end
