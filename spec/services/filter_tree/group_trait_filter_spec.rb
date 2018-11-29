require 'rails_helper'

RSpec.describe FilterTree::GroupTraitFilter do
  context 'it behaves similar to a particle filter' do
    let(:type) { 'group_trait' }

    before :each do
      seed_trait(name: 'bar', id: property_index, scope: 'group')
    end

    let(:event_index) { 21 }
    let(:property_index) { 73 }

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
            event: event_index,
            property: property_index,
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

            expect(subject.errors.full_messages).to include 'Min must be less than 3'
            expect(subject.errors.full_messages).to include 'Max must be greater than 10'
          end
        end

        context 'when comparison mode is "in"' do
          let(:mode) { 'in' }

          context 'when items are missing' do
            let(:items) { nil }

            it 'is invalid' do
              expect(subject.valid?).to eq false
            end

            it 'includes a descriptive error message' do
              subject.valid?

              expect(subject.errors.full_messages).to include "Comparison items can't be blank"
            end
          end

          context 'when items is not an array' do
            let(:items) { 'foo' }

            it 'is invalid' do
              expect(subject.valid?).to eq false
            end

            it 'includes a descriptive error message' do
              subject.valid?

              expect(subject.errors.full_messages).to include 'Comparison items is not an array of strings'
            end
          end

          context 'when items is not an array of strings' do
            let(:items) { [1, 'foo'] }

            it 'is invalid' do
              expect(subject.valid?).to eq false
            end

            it 'includes a descriptive error message' do
              subject.valid?

              expect(subject.errors.full_messages).to include 'Comparison items is not an array of strings'
            end
          end

          context 'when items are present' do
            let(:items) { %w(foo bar) }

            it 'is valid' do
              expect(subject.valid?).to eq true
            end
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

    describe '#property' do
      subject { described_class.new(property: property_index, db: db) }

      it 'is the property value' do
        expect(subject.property).to eq property_index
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

    describe '#comparison_items' do
      let(:items) { %w(foo bar) }

      subject { described_class.new(comparison_items: items, db: db) }

      it 'is the comparison string value' do
        expect(subject.comparison_items).to eq items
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

      context 'when a property is an ID' do
        subject { described_class.new(scope: 'account', property: property_index, db: db) }

        it 'translates to the property name' do
          expect(subject.to_h[:property]).to eq 'bar'
        end

        context 'when a property is a name' do
          subject { described_class.new(scope: 'account', property: 'bar', db: db) }

          it 'returns the property name' do
            expect(subject.to_h[:property]).to eq 'bar'
          end
        end
      end

      context 'when a property value is not provided' do
        it 'excludes the property value' do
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

      context 'when a comparison string is provided' do
        let(:items) { %w(foo bar) }

        subject { described_class.new(comparison_items: items, db: db) }

        it 'includes the value' do
          expect(subject.to_h[:comparisonItems]).to eq items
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

  describe '#to_sql' do
    let(:property_index) { 73 }
    let(:property_name) { 'foo' }

    subject do
      described_class.new(
        type: 'group_trait',
        db: db,
        property: property,
        timezone: 'UTC',
        scope: 'account'
      )
    end

    before { seed_trait(name: property_name, id: property_index, scope: 'group') }

    context 'when given a trait ID' do
      let(:property) { property_index }

      it 'returns the appropriate sql' do
        expect(subject.to_sql).to eq(%[
          SELECT DISTINCT user_id
          FROM user_groups
          WHERE group_id IN (
            SELECT group_id
            FROM group_traits_with_values
            WHERE trait_id = 73
              AND (last_value IS NOT NULL)
          )
        ].squish)
      end
    end

    context 'when given a trait name' do
      let(:property) { property_name }

      it 'returns the appropriate sql' do
        expect(subject.to_sql).to eq(%[
          SELECT DISTINCT user_id
          FROM user_groups
          WHERE group_id IN (
            SELECT group_id
            FROM group_traits_with_values
            WHERE trait_id = 73
              AND (last_value IS NOT NULL)
          )
        ].squish)
      end
    end
  end
end
