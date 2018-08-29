require 'rails_helper'

RSpec.xdescribe FilterTree::LogicalOperator do
  it_behaves_like :filters

  context 'validations' do
    let(:type) { 'and' }
    let(:operands) { [{ type: 'event', event: 37 }] }

    before(:each) { seed_event(id: 37, name: 'foo') }

    subject do
      described_class.new(type: type, operands: operands, db: db, timezone: 'UTC')
    end

    context 'when type is "and"' do
      let(:type) { 'and' }

      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when type is invalid' do
      let(:type) { 'wutang' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include(
          'Type must be "and"'
        )
      end
    end

    context 'when operands is empty' do
      let(:operands) { [] }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Operands can't be blank"
      end
    end

    context 'when children are invalid' do
      let(:operands) { [{ type: 'event' }] }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to match_array(["Event can't be blank"])
      end
    end

    context "when children's children are invalid" do
      let(:operands) do
        [
          {
            type: 'and',
            operands: [{ type: 'event' }]
          }
        ]
      end

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include("Event can't be blank")
      end
    end
  end

  context '#operands' do
    let(:operands) { [{ type: 'event', event: 37 }] }

    subject do
      described_class.new(type: 'and', operands: operands, db: db, timezone: 'UTC')
    end

    it 'returns an array of the appropriate filter objects' do
      expect(subject.operands.first).to be_an FilterTree::EventFilter
    end
  end

  describe '#to_h' do
    let(:params) do
      {
        type: 'and',
        operands: operands
      }
    end
    let(:operands) { [{ type: 'event', event: 37 }] }
    let(:operator) { described_class.new(db: db, timezone: 'UTC', **params) }

    before(:each) { seed_event(id: 37, name: 'foo') }

    subject { operator.to_h }

    it 'includes the operands' do
      expect(subject[:operands]).to include({
        type: 'event',
        event: 37,
        negate: false
      })
    end

    context 'when operator has a dateRange' do
      let(:params) do
        {
          type: 'then',
          operands: operands,
          date_range: {
            type: 'preset',
            preset: 'last_7_days'
          }
        }
      end

      it 'includes the date range' do
        expect(subject).to include({
          dateRange: {
            type: 'preset',
            preset: 'last_7_days'
          }
        })
      end
    end
  end

  describe '#to_sql' do
    let(:operands) do
      [
        { type: 'event', event: 'foo' },
        { type: 'property', property: 'foofoo' },
        { type: 'event', event: 'foofoofoo' }
      ]
    end

    before(:each) do
      seed_event(id: 37, name: 'foo')
      seed_trait(id: 97, name: 'foofoo')
      seed_event(id: 42, name: 'foofoofoo')
    end

    subject do
      described_class.new(type: 'and', operands: operands, db: db, timezone: 'UTC')
    end

    it 'unions the sql of its operands' do
      expect(subject.to_sql).to eq(%[
        SELECT DISTINCT user_id
        FROM (
          (
            SELECT DISTINCT(user_id)
            FROM user_event_counts
            WHERE event_id = 37
            AND count >= 1
          ) UNION ALL (
            SELECT user_id
            FROM user_traits_resolved_values
            WHERE trait_id = 97
            AND last_value IS NOT NULL
          ) UNION ALL (
            SELECT DISTINCT(user_id)
            FROM user_event_counts
            WHERE event_id = 42
            AND count >= 1
          )
        ) user_ids
        WHERE user_id NOT IN (SELECT user_id FROM user_blacklist)
        GROUP BY user_id
        HAVING COUNT(*) = 3;
      ].squish)
    end
  end
end
