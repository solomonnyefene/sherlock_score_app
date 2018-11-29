require 'rails_helper'

RSpec.describe FilterTree::EventFilter do
  let(:type) { 'event' }

  it_behaves_like :particle_filters

  describe 'validations' do
    context 'when type is not "event"' do
      subject { described_class.new(type: 'property', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end

    context 'when event is omitted' do
      subject { described_class.new(type: 'event', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Event can't be blank"
      end
    end

    context 'when frequency occurrence is not an accepted occurrence' do
      subject { described_class.new(frequencyOccurrence: 'wutang', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include(
          'Frequency occurrence must be one of "at_least", "at_most", "exactly"'
        )
      end
    end

    context 'when frequency value is negative' do
      subject { described_class.new(frequencyValue: -1, db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include(
          'Frequency value must be greater than or equal to 0'
        )
      end
    end

    context 'when frequency value is not a number' do
      subject { described_class.new(frequencyValue: 'wutang', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include(
          'Frequency value is not a number'
        )
      end
    end

    context 'when frequency value is not an integer' do
      subject { described_class.new(frequencyValue: 1.2, db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include(
          'Frequency value must be an integer'
        )
      end
    end
  end

  describe '#to_h' do
    before(:each) { seed_event(id: 21, name: 'foo') }

    let(:attrs) do
      {
        type: 'event',
        event: 21,
        negate: false,
        frequencyOccurrence: 'at_least',
        frequencyValue: 1
      }
    end

    subject { FilterTree::EventFilter.new(db: db, timezone: 'UTC', **attrs).to_h }

    it 'returns a hash of attributes' do
      expect(subject.symbolize_keys).to eq(
        type: 'event',
        negate: false,
        event: 'foo',
        frequencyOccurrence: 'at_least',
        frequencyValue: 1
      )
    end

    context 'when given an event id' do
      let(:attrs) { { event: 21 } }

      it 'translates the event id to a name' do
        expect(subject[:event]).to eq 'foo'
      end
    end

    context 'when given an event name' do
      let(:attrs) { { event: 'foo' } }

      it 'preserves the name' do
        expect(subject[:event]).to eq 'foo'
      end
    end
  end

  describe '#to_sql' do
    before(:each) { seed_event(id: 21, name: 'foo') }

    subject { FilterTree::EventFilter.new(db: db, timezone: 'UTC', **attrs) }

    context 'when not negating' do
      let(:attrs) do
        {
          type: 'event',
          event: 'foo',
          negate: false
        }
      end

      it 'translates to the proper SQL' do
        expect(subject.to_sql).to eq(%[
          SELECT id AS user_id FROM users LEFT JOIN (
            SELECT user_id, SUM(count) AS event_count
            FROM user_event_counts_all_time
            WHERE event_id = 21
            GROUP BY user_id
          ) matching_users ON users.id = matching_users.user_id
          WHERE (
            IFNULL(event_count, 0) >= 1
          )
        ].squish)
      end
    end

    context 'when negating' do
      let(:attrs) do
        {
          type: 'event',
          event: 'foo',
          negate: true,
          dateRange: {
            type: 'preset',
            preset: 'ever'
          }
        }
      end

      it 'translates to the proper SQL' do
        expect(subject.to_sql).to eq(%[
          SELECT id AS user_id FROM users LEFT JOIN (
            SELECT user_id, SUM(count) AS event_count
            FROM user_event_counts_all_time
            WHERE event_id = 21
            GROUP BY user_id
          ) matching_users ON users.id = matching_users.user_id
          WHERE NOT (
            IFNULL(event_count, 0) >= 1
          )
        ].squish)
      end
    end

    context 'when using a frequency occurrence of "at_least"' do
      let(:attrs) do
        {
          type: 'event',
          event: 'foo',
          negate: false,
          frequencyOccurrence: 'at_least',
          frequencyValue: 7
        }
      end

      it 'translates to the proper SQL' do
        expect(subject.to_sql).to eq(%[
          SELECT id AS user_id FROM users LEFT JOIN (
            SELECT user_id, SUM(count) AS event_count
            FROM user_event_counts_all_time
            WHERE event_id = 21
            GROUP BY user_id
          ) matching_users ON users.id = matching_users.user_id
          WHERE (
            IFNULL(event_count, 0) >= 7
          )
        ].squish)
      end
    end

    context 'when using a frequency occurrence of "at_most"' do
      let(:attrs) do
        {
          type: 'event',
          event: 'foo',
          negate: false,
          frequencyOccurrence: 'at_most',
          frequencyValue: 7
        }
      end

      it 'translates to the proper SQL' do
        expect(subject.to_sql).to eq(%[
          SELECT id AS user_id FROM users LEFT JOIN (
            SELECT user_id, SUM(count) AS event_count
            FROM user_event_counts_all_time
            WHERE event_id = 21
            GROUP BY user_id
          ) matching_users ON users.id = matching_users.user_id
          WHERE (
            IFNULL(event_count, 0) <= 7
          )
        ].squish)
      end
    end

    context 'when using a frequency occurrence of "exactly"' do
      let(:attrs) do
        {
          type: 'event',
          event: 'foo',
          negate: false,
          frequencyOccurrence: 'exactly',
          frequencyValue: 7
        }
      end

      it 'translates to the proper SQL' do
        expect(subject.to_sql).to eq(%[
          SELECT id AS user_id FROM users LEFT JOIN (
            SELECT user_id, SUM(count) AS event_count
            FROM user_event_counts_all_time
            WHERE event_id = 21
            GROUP BY user_id
          ) matching_users ON users.id = matching_users.user_id
          WHERE (
            IFNULL(event_count, 0) = 7
          )
        ].squish)
      end
    end

    context 'when using a date range' do
      let(:attrs) do
        {
          type: 'event',
          event: 'foo',
          negate: false,
          dateRange: {
            type: 'preset',
            preset: 'last_7_days'
          }
        }
      end

      before { Timecop.freeze('2018-11-12') } # 17847 days since epoch
      after { Timecop.return }

      it 'translates to the proper SQL' do
        expect(subject.to_sql).to eq(%[
          SELECT id AS user_id FROM users LEFT JOIN (
            SELECT user_id, SUM(count) AS event_count
            FROM user_event_counts_by_day
            WHERE event_id = 21
              AND (17847 - days_since_epoch - 1) BETWEEN 0 AND 7
            GROUP BY user_id
          ) matching_users ON users.id = matching_users.user_id
          WHERE (
            IFNULL(event_count, 0) >= 1
          )
        ].squish)
      end
    end
  end
end
