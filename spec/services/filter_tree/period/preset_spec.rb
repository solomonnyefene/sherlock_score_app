require 'rails_helper'

RSpec.xdescribe FilterTree::Period::Preset do
  describe 'validations' do
    subject { described_class.new(type: 'preset', preset: preset) }

    context 'when "ever"' do
      let(:preset) { 'ever' }

      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when "this_month_to_date"' do
      let(:preset) { 'this_month_to_date' }

      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when "today"' do
      let(:preset) { 'today' }

      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when "yesterday"' do
      let(:preset) { 'yesterday' }

      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when "last_x_days"' do
      let(:preset) { 'last_7_days' }

      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when invalid' do
      let(:preset) { 'last__days' }

      it 'is invalid' do
        subject.valid?

        expect(subject.errors.full_messages).to eq(
          ['Preset must be one of "today", "yesterday", "this_month_to_date", "ever", /\Alast_(\d+)_days\z/i']
        )
      end
    end
  end

  describe '#start_date' do
    let(:tz) { 'US/Pacific' }

    subject { described_class.new(type: 'preset', preset: preset, timezone: tz) }

    before { Timecop.freeze('2017-01-15T10:30:00-08:00') }
    after  { Timecop.return }

    context 'when preset is today' do
      let(:preset) { 'today' }

      it 'is the proper date' do
        expect(subject.start_date.iso8601).to eq '2017-01-15T00:00:00-08:00'
      end
    end

    context 'when preset is yesterday' do
      let(:preset) { 'yesterday' }

      it 'is the proper date' do
        expect(subject.start_date.iso8601).to eq '2017-01-14T00:00:00-08:00'
      end
    end

    context 'when preset is this month to date' do
      let(:preset) { 'this_month_to_date' }

      it 'is the proper date' do
        expect(subject.start_date.iso8601).to eq '2017-01-01T00:00:00-08:00'
      end
    end

    context 'when preset is ever' do
      let(:preset) { 'ever' }

      it 'is the proper date' do
        expect(subject.start_date.iso8601).to eq '1970-01-01T16:00:00-08:00'
      end
    end

    context 'when preset is last_x_days' do
      let(:preset) { 'last_14_days' }

      it 'is the proper date' do
        expect(subject.start_date.iso8601).to eq '2017-01-01T00:00:00-08:00'
      end
    end
  end

  describe '#end_date' do
    let(:tz) { 'US/Pacific' }

    subject { described_class.new(type: 'preset', preset: preset, timezone: tz) }

    before { Timecop.freeze('2017-01-15T10:30:00-08:00') }
    after  { Timecop.return }

    context 'when preset is today' do
      let(:preset) { 'today' }

      it 'is the proper date' do
        expect(subject.end_date.iso8601).to eq '2017-01-15T23:59:59-08:00'
      end
    end

    context 'when preset is yesterday' do
      let(:preset) { 'yesterday' }

      it 'is the proper date' do
        expect(subject.end_date.iso8601).to eq '2017-01-15T23:59:59-08:00'
      end
    end

    context 'when preset is this month to date' do
      let(:preset) { 'this_month_to_date' }

      it 'is the proper date' do
        expect(subject.end_date.iso8601).to eq '2017-01-15T23:59:59-08:00'
      end
    end

    context 'when preset is ever' do
      let(:preset) { 'ever' }

      it 'is the proper date' do
        expect(subject.end_date.iso8601).to eq '2049-12-31T16:00:00-08:00'
      end
    end

    context 'when preset is last_x_days' do
      let(:preset) { 'last_14_days' }

      it 'is the proper date' do
        expect(subject.end_date.iso8601).to eq '2017-01-15T23:59:59-08:00'
      end
    end
  end

  describe '#to_sql' do
    subject { described_class.new(type: 'preset', preset: preset, db: db) }

    before { Timecop.freeze('2017-01-30') }
    after { Timecop.return }

    context 'when preset is today' do
      let(:preset) { 'today' }

      it 'returns the proper SQL' do
        expect(subject.to_sql).to eq(%[
          AND days_ago >= 0 AND days_ago <= 0
        ].squish)
      end
    end

    context 'when preset is yesterday' do
      let(:preset) { 'yesterday' }

      it 'returns the proper SQL' do
        expect(subject.to_sql).to eq(%[
          AND days_ago >= 0 AND days_ago <= 1
        ].squish)
      end
    end

    context 'when preset is ever' do
      let(:preset) { 'ever' }

      it 'returns the proper SQL' do
        expect(subject.to_sql).to eq(%[
          AND days_ago >= 0 AND days_ago <= 90
        ].squish)
      end
    end

    context 'when preset is last_x_days' do
      let(:preset) { 'last_7_days' }

      it 'returns the proper SQL' do
        expect(subject.to_sql).to eq(%[
          AND days_ago >= 0 AND days_ago <= 7
        ].squish)
      end
    end
  end
end
