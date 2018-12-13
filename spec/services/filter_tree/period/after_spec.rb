require 'rails_helper'

RSpec.describe FilterTree::Period::After do
  describe 'validations' do
    let(:attrs) { { type: 'after', date: date } }

    subject { described_class.new(attrs) }

    before { subject.valid? }

    context 'when rolling' do
      let(:date) { '-P2D' }

      it 'is valid' do
        expect(subject.errors.full_messages).to eq([])
      end

      context 'when duration is invalid' do
        let(:date) { '-P2H' }

        it 'is invalid' do
          expect(subject.errors.full_messages).to eq(['Date must conform to ISO 8601 duration'])
        end
      end
    end

    context 'when static' do
      let(:date) { '2017-01-15' }

      it 'is valid' do
        expect(subject.errors.full_messages).to eq([])
      end

      context 'when after is not ISO8601 compliant' do
        let(:date) { '17-01-15' }

        it 'is invalid' do
          expect(subject.errors.full_messages).to eq(['Date must conform to ISO 8601'])
        end
      end
    end
  end

  describe '#to_h' do
    subject { described_class.new(type: 'after', date: date, timezone: 'US/Pacific') }

    before { Timecop.freeze('2017-01-17T12:00:00-08:00') }
    after  { Timecop.return }

    context 'when rolling' do
      let(:date) { '-P2D' }

      it 'includes the type' do
        expect(subject.to_h[:type]).to eq 'after'
      end

      it 'includes the date' do
        expect(subject.to_h[:date]).to eq '-P2D'
      end

      it 'includes a legacy format date range id of "custom"' do
        expect(subject.to_h[:dateRangeId]).to eq 'custom'
      end

      it 'includes a legacy format start date' do
        expect(subject.to_h[:startDate]).to eq '2017-01-15T12:00:00-08:00'
      end

      it 'includes a legacy format end date' do
        expect(subject.to_h[:endDate]).to eq '2017-01-17T12:00:00-08:00'
      end
    end

    context 'when static' do
      let(:date) { '2017-01-15' }

      it 'includes the type' do
        expect(subject.to_h[:type]).to eq 'after'
      end

      it 'includes the date' do
        expect(subject.to_h[:date]).to eq '2017-01-15'
      end

      it 'includes a legacy format date range id of "custom"' do
        expect(subject.to_h[:dateRangeId]).to eq 'custom'
      end

      it 'includes a legacy format start date' do
        expect(subject.to_h[:startDate]).to eq '2017-01-15T00:00:00-08:00'
      end

      it 'includes a legacy format end date' do
        expect(subject.to_h[:endDate]).to eq '2017-01-17T12:00:00-08:00'
      end
    end
  end

  describe '#start_date' do
    subject { described_class.new(type: 'after', date: date, timezone: 'US/Pacific') }

    context 'when rolling' do
      let(:date) { '-P2D' }

      before { Timecop.freeze('2017-01-17T12:00:00-08:00') }
      after  { Timecop.return }

      it 'returns the correct date' do
        expect(subject.start_date.iso8601).to eq '2017-01-15T12:00:00-08:00'
      end
    end

    context 'when static' do
      let(:date) { '2017-01-15' }

      it 'returns the correct date' do
        expect(subject.start_date.iso8601).to eq '2017-01-15T00:00:00-08:00'
      end
    end

    context 'when static with time' do
      let(:date) { '2017-01-15T10:30:00' }

      it 'returns the correct date' do
        expect(subject.start_date.iso8601).to eq '2017-01-15T10:30:00-08:00'
      end
    end
  end

  describe '#end_date' do
    subject { described_class.new(type: 'after', date: date, timezone: 'US/Pacific') }

    before { Timecop.freeze('2017-01-17T12:00:00-08:00') }
    after  { Timecop.return }

    context 'when rolling' do
      let(:date) { '-P2D' }

      it 'returns the correct date' do
        expect(subject.end_date.iso8601).to eq '2017-01-17T12:00:00-08:00'
      end
    end

    context 'when static' do
      let(:date) { '2017-01-15' }

      it 'returns the correct date' do
        expect(subject.end_date.iso8601).to eq '2017-01-17T12:00:00-08:00'
      end
    end
  end

  describe 'ISO 8601 durations' do
    let(:days) { described_class.new(type: 'after', date: '-P2D') }
    let(:hours) { described_class.new(type: 'after', date: '-PT48H') }

    before { Timecop.freeze }
    after  { Timecop.return }

    it 'convert appropriately' do
      expect(days.start_date.iso8601).to eq hours.start_date.iso8601
    end
  end

  describe '#to_sql' do
    subject { described_class.new(type: 'after', date: date, db: db) }

    context 'when static' do
      let(:date) { '2017-01-15' }

      before { Timecop.freeze('2017-01-30T12:00:00Z') }
      after { Timecop.return }

      it 'is a SQL expression fragment' do
        expect(subject.to_sql).to eq(%[
          BETWEEN 0 AND 15
        ].squish)
      end
    end

    context 'when rolling' do
      let(:date) { '-P2D' }

      before { Timecop.freeze('2017-01-30T12:00:00Z') }
      after { Timecop.return }

      it 'is a SQL expression fragment' do
        expect(subject.to_sql).to eq(%[
          BETWEEN 0 AND 2
        ].squish)
      end
    end
  end

  describe '#to_timestamp_sql' do
    let(:filter) { described_class.new(type: 'after', date: date, timezone: 'US/Pacific') }

    subject { filter.to_timestamp_sql }

    context 'when static' do
      let(:date) { '2017-01-15' }

      it 'is a date expression' do
        expect(subject).to eq '>= 1484467200000' # 2017-01-15T00:00:00-08:00
      end
    end

    context 'when static with time' do
      let(:date) { '2017-01-15T10:30:00' }

      it 'is a date expression' do
        expect(subject).to eq '>= 1484505000000' # 2017-01-15T10:30:00-08:00
      end
    end

    context 'when rolling' do
      let(:date) { '-P2D' }

      before { Timecop.freeze('2017-01-30T12:00:00Z') }
      after { Timecop.return }

      it 'is a date expression' do
        expect(subject).to eq '>= 1485604800000' # 2017-01-28T12:00:00-08:00
      end
    end
  end
end
