require 'rails_helper'

RSpec.describe DateRangeHelpers do
  before(:each) { Timecop.freeze(now) }
  after(:each)  { Timecop.return }
  let(:sf_timezone) { ActiveSupport::TimeZone['US/Pacific'] }
  let(:identifier) { sf_timezone.name }

  describe '#any_time' do
    let(:subject) { DateRangeHelpers.any_time }

    context 'when it is 1:30 on March 2nd, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 2, 1, 30) }
      let(:expected_start) { Time.gm(1970, 1, 2, 0, 0, 0) }
      let(:expected_end) { Time.gm(2050, 1, 1, 0, 0, 0) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 2nd, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 2, 1, 30) }
      let(:expected_start) { sf_timezone.local(1970, 1, 1, 16, 0, 0) }
      let(:expected_end) { sf_timezone.local(2049, 12, 31, 16, 0, 0) }

      subject { DateRangeHelpers.any_time(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#today' do
    let(:subject) { DateRangeHelpers.today }

    context 'when it is 1:30 on March 2nd, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 2, 1, 30) }
      let(:expected_start) { Time.gm(2015, 3, 2, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 3, 2, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 2nd, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 2, 1, 30) }
      let(:expected_start) { sf_timezone.local(2015, 3, 2, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2015, 3, 2, 23, 59, 59) }

      subject { DateRangeHelpers.today(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#yesterday' do
    let(:subject) { DateRangeHelpers.yesterday }

    context 'when it is 1:30 on March 2nd, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 2, 1, 30) }
      let(:expected_start) { Time.gm(2015, 3, 1, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 3, 2, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 2nd, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 2, 1, 30) }
      let(:expected_start) { sf_timezone.local(2015, 3, 1, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2015, 3, 2, 23, 59, 59) }

      subject { DateRangeHelpers.yesterday(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#last_7_days' do
    let(:subject) { DateRangeHelpers.last_7_days }

    context 'when it is 1:30 on March 9th, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 9, 1, 30) }
      let(:expected_start) { Time.gm(2015, 3, 2, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 3, 9, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 9th, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 9, 1, 30) }
      let(:expected_start) { sf_timezone.local(2015, 3, 2, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2015, 3, 9, 23, 59, 59) }

      subject { DateRangeHelpers.last_7_days(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#last_30_days' do
    let(:subject) { DateRangeHelpers.last_30_days }

    context 'when it is 1:30 on March 10th, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 10, 1, 30) }
      let(:expected_start) { Time.gm(2015, 2, 8, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 3, 10, 23, 59, 59) }

      # there are 28 days in February in 2015
      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 10th, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 10, 1, 30) }
      let(:expected_start) { sf_timezone.local(2015, 2, 8, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2015, 3, 10, 23, 59, 59) }

      subject { DateRangeHelpers.last_30_days(identifier) }

      # there are 28 days in February in 2015
      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#last_90_days' do
    let(:subject) { DateRangeHelpers.last_90_days }

    context 'when it is 1:30 on March 1st, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 1, 1, 30) }
      let(:expected_start) { Time.gm(2014, 12, 1, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 3, 1, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 1st, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 1, 1, 30) }
      let(:expected_start) { sf_timezone.local(2014, 12, 1, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2015, 3, 1, 23, 59, 59) }

      subject { DateRangeHelpers.last_90_days(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#this_month_to_date' do
    let(:subject) { DateRangeHelpers.this_month_to_date }

    context 'when it is 1:30 on March 15th, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { Time.gm(2015, 3, 1, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 3, 15, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 15th, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { sf_timezone.local(2015, 3, 1, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2015, 3, 15, 23, 59, 59) }

      subject { DateRangeHelpers.this_month_to_date(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#last_month' do
    let(:subject) { DateRangeHelpers.last_month }

    context 'when it is 1:30 on March 15th, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { Time.gm(2015, 2, 1, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 2, 28, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 15th, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { sf_timezone.local(2015, 2, 1, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2015, 2, 28, 23, 59, 59) }

      subject { DateRangeHelpers.last_month(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#last_month_to_date' do
    let(:subject) { DateRangeHelpers.last_month_to_date }

    context 'when it is 1:30 on March 15th, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { Time.gm(2015, 2, 1, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 2, 15, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 15th, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { sf_timezone.local(2015, 2, 1, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2015, 2, 15, 23, 59, 59) }

      subject { DateRangeHelpers.last_month_to_date(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    describe 'when the previous month is shorter than the current month' do
      let(:now) { Time.gm(2015, 10, 31, 1, 30) }
      let(:expected_start) { Time.gm(2015, 9, 1, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 9, 30, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#this_quarter_to_date' do
    let(:subject) { DateRangeHelpers.this_quarter_to_date }

    context 'when it is 1:30 on March 15th, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { Time.gm(2015, 1, 1, 0, 0, 0) }
      let(:expected_end) { Time.gm(2015, 3, 15, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 15th, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { sf_timezone.local(2015, 1, 1, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2015, 3, 15, 23, 59, 59) }

      subject { DateRangeHelpers.this_quarter_to_date(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#last_quarter' do
    let(:subject) { DateRangeHelpers.last_quarter }

    context 'when it is 1:30 on March 15th, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { Time.gm(2014, 10, 1, 0, 0, 0) }
      let(:expected_end) { Time.gm(2014, 12, 31, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 15th, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { sf_timezone.local(2014, 10, 1, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2014, 12, 31, 23, 59, 59) }

      subject { DateRangeHelpers.last_quarter(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end

  describe '#last_quarter_to_date' do
    let(:subject) { DateRangeHelpers.last_quarter_to_date }

    context 'when it is 1:30 on March 15th, 2015' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { Time.gm(2014, 10, 1, 0, 0, 0) }
      let(:expected_end) { Time.gm(2014, 12, 15, 23, 59, 59) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end

    context 'when it is 1:30 on March 15th, 2015 US/Pacific' do
      let(:now) { sf_timezone.local(2015, 3, 15, 1, 30) }
      let(:expected_start) { sf_timezone.local(2014, 10, 1, 0, 0, 0) }
      let(:expected_end) { sf_timezone.local(2014, 12, 15, 23, 59, 59) }

      subject { DateRangeHelpers.last_quarter_to_date(identifier) }

      it 'returns the expected range' do
        expect(subject.first.to_i).to eq expected_start.to_i
        expect(subject.last.to_i).to eq expected_end.to_i
      end
    end
  end
end
