require "rails_helper"

RSpec.describe FilterTree::Period::Between do
  describe "validations" do
    let(:attrs) { { type: "between", date: date } }

    subject { described_class.new(attrs) }

    before { subject.valid? }

    context "when static" do
      let(:date) { "2017-01-15/2017-01-17" }

      it "is valid" do
        expect(subject.errors.full_messages).to eq([])
      end

      context "when date is not ISO8601 compliant" do
        let(:date) { "17-01-15/17-01-17" }

        it "is invalid" do
          expect(subject.errors.full_messages).to eq(
            [
              "Start of interval must conform to ISO 8601",
              "End of interval must conform to ISO 8601"
            ]
          )
        end
      end

      context "when interval is disjoint" do
        let(:date) { "2017-01-15/2017-01-01" }

        it "is invalid" do
          expect(subject.errors.full_messages).to eq(
            ["Date interval start does not precede end"]
          )
        end
      end
    end

    context "when rolling" do
      let(:date) { "-P7D/-P2D" }

      it "is valid" do
        expect(subject.errors.full_messages).to eq([])
      end

      context "when date is not ISO8601 duration compliant" do
        let(:date) { "-PWU/-PTANG" }

        it "is invalid" do
          expect(subject.errors.full_messages).to eq(
            [
              "Start of interval must conform to ISO 8601",
              "End of interval must conform to ISO 8601"
            ]
          )
        end
      end

      context "when interval is disjoint" do
        let(:date) { "-P2D/-P5D" }

        it "is invalid" do
          expect(subject.errors.full_messages).to eq(
            ["Date interval start does not precede end"]
          )
        end
      end

      context "when start date is absent" do
        let(:date) { "/-P5D" }

        it "is invalid" do
          expect(subject.errors.full_messages).to eq(
            ["Start of interval must conform to ISO 8601"]
          )
        end
      end

      context "when start date contains a positive duration" do
        let(:date) { "P2D/-P2D" }

        it "is invalid" do
          expect(subject.errors.full_messages).to eq(
            [
              'Duration must be in the past (e.g. "-P2D")',
              "Date interval start does not precede end"
            ]
          )
        end
      end
    end

    context "when start is static and end is rolling" do
      let(:date) { "2017-01-01/-P2D" }

      it "is valid" do
        expect(subject.errors.full_messages).to eq([])
      end

      context "when interval is disjoint" do
        let(:date) { "2050-01-01/-P5D" }

        it "is invalid" do
          expect(subject.errors.full_messages).to eq(
            ["Date interval start does not precede end"]
          )
        end
      end
    end

    context "when start is rolling and end is static" do
      let(:date) { "-P2D/2050-01-01" }

      it "is valid" do
        expect(subject.errors.full_messages).to eq([])
      end

      context "when interval is disjoint" do
        let(:date) { "-P2D/2017-01-01" }

        it "is invalid" do
          expect(subject.errors.full_messages).to eq(
            ["Date interval start does not precede end"]
          )
        end
      end
    end
  end

  describe "#to_h" do
    subject { described_class.new(type: "between", date: date, timezone: "US/Pacific") }

    context "when static" do
      let(:date) { "2017-01-15/2017-01-17" }

      it "includes the type" do
        expect(subject.to_h[:type]).to eq "between"
      end

      it "includes the date" do
        expect(subject.to_h[:date]).to eq "2017-01-15/2017-01-17"
      end

      it 'includes a legacy format date range id of "custom"' do
        expect(subject.to_h[:dateRangeId]).to eq "custom"
      end

      it "includes a legacy format start date" do
        expect(subject.to_h[:startDate]).to eq "2017-01-15T00:00:00-08:00"
      end

      it "includes a legacy format end date" do
        expect(subject.to_h[:endDate]).to eq "2017-01-17T23:59:59-08:00"
      end
    end

    context "when rolling" do
      let(:date) { "-P2D/-P0D" }

      before { Timecop.freeze("2017-01-17T12:00:00-08:00") }
      after  { Timecop.return }

      it "includes the type" do
        expect(subject.to_h[:type]).to eq "between"
      end

      it "includes the date" do
        expect(subject.to_h[:date]).to eq "-P2D/-P0D"
      end

      it 'includes a legacy format date range id of "custom"' do
        expect(subject.to_h[:dateRangeId]).to eq "custom"
      end

      it "includes a legacy format start date" do
        expect(subject.to_h[:startDate]).to eq "2017-01-15T12:00:00-08:00"
      end

      it "includes a legacy format end date" do
        expect(subject.to_h[:endDate]).to eq "2017-01-17T12:00:00-08:00"
      end
    end

    context "when start date is static and end is dynamic" do
      let(:date) { "2017-01-15/-P0D" }

      before { Timecop.freeze("2017-01-17T12:00:00-08:00") }
      after  { Timecop.return }

      it "includes the type" do
        expect(subject.to_h[:type]).to eq "between"
      end

      it "includes the date" do
        expect(subject.to_h[:date]).to eq "2017-01-15/-P0D"
      end

      it 'includes a legacy format date range id of "custom"' do
        expect(subject.to_h[:dateRangeId]).to eq "custom"
      end

      it "includes a legacy format start date" do
        expect(subject.to_h[:startDate]).to eq "2017-01-15T00:00:00-08:00"
      end

      it "includes a legacy format end date" do
        expect(subject.to_h[:endDate]).to eq "2017-01-17T12:00:00-08:00"
      end
    end

    context "when start date is dynamic and end date is static" do
      let(:date) { "-P2D/2017-01-17" }

      before { Timecop.freeze("2017-01-17T12:00:00-08:00") }
      after  { Timecop.return }

      it "includes the type" do
        expect(subject.to_h[:type]).to eq "between"
      end

      it "includes the date" do
        expect(subject.to_h[:date]).to eq "-P2D/2017-01-17"
      end

      it 'includes a legacy format date range id of "custom"' do
        expect(subject.to_h[:dateRangeId]).to eq "custom"
      end

      it "includes a legacy format start date" do
        expect(subject.to_h[:startDate]).to eq "2017-01-15T12:00:00-08:00"
      end

      it "includes a legacy format end date" do
        expect(subject.to_h[:endDate]).to eq "2017-01-17T23:59:59-08:00"
      end
    end
  end

  describe "#start_date" do
    subject { described_class.new(type: "between", date: date, timezone: "US/Pacific") }

    context "when static" do
      let(:date) { "2017-01-15/2017-01-17" }

      it "returns the correct date" do
        expect(subject.start_date.iso8601).to eq "2017-01-15T00:00:00-08:00"
      end
    end

    context "when static with time" do
      let(:date) { "2017-01-15T10:30:00/2017-01-17" }

      it "returns the correct date" do
        expect(subject.start_date.iso8601).to eq "2017-01-15T10:30:00-08:00"
      end
    end

    context "when dynamic" do
      let(:date) { "-P2D/2017-01-17" }

      before { Timecop.freeze("2017-01-17T12:00:00-08:00") }
      after  { Timecop.return }

      it "returns the correct date" do
        expect(subject.start_date.iso8601).to eq "2017-01-15T12:00:00-08:00"
      end
    end
  end

  describe "#end_date" do
    subject { described_class.new(type: "between", date: date, timezone: "US/Pacific") }

    context "when static" do
      let(:date) { "2017-01-15/2017-01-17" }

      it "returns the correct date" do
        expect(subject.end_date.iso8601).to eq "2017-01-17T23:59:59-08:00"
      end
    end

    context "when static with time" do
      let(:date) { "2017-01-15/2017-01-17T10:30:00" }

      it "returns the correct date" do
        expect(subject.end_date.iso8601).to eq "2017-01-17T10:30:00-08:00"
      end
    end

    context "when dynamic" do
      let(:date) { "2017-01-15/-P0D" }

      before { Timecop.freeze("2017-01-17T12:00:00-08:00") }
      after  { Timecop.return }

      it "returns the correct date" do
        expect(subject.end_date.iso8601).to eq "2017-01-17T12:00:00-08:00"
      end
    end
  end

  describe "#to_sql" do
    subject { described_class.new(type: "between", date: date) }

    context "when static" do
      let(:date) { "2017-01-15/2017-01-30" }

      before { Timecop.freeze("2017-01-30") }
      after { Timecop.return }

      it "is a SQL fragment" do
        expect(subject.to_sql).to eq "BETWEEN 0 AND 15"
      end
    end

    context "when rolling" do
      let(:date) { "-P2D/-P0D" }

      before { Timecop.freeze("2017-01-30") }
      after { Timecop.return }

      it "is a SQL fragment" do
        expect(subject.to_sql).to eq "BETWEEN 0 AND 2"
      end
    end
  end

  describe "#to_timestamp_sql" do
    let(:filter) { described_class.new(type: "between", date: date, timezone: "US/Pacific") }

    subject { filter.to_timestamp_sql }

    context "when static" do
      let(:date) { "2017-01-15/2017-01-17" }

      it "is a SQL fragment" do
        expect(subject).to eq "BETWEEN 1484467200000 AND 1484726399000" # 2017-01-15T00:00:00-08:00 => 2017-01-17T23:59:59-08:00
      end
    end

    context "when static with timestamp" do
      let(:date) { "2017-01-15T10:30:00/2017-01-17T10:30:00" }

      it "is a SQL fragment" do
        expect(subject).to eq "BETWEEN 1484505000000 AND 1484677800000" # 2017-01-15T10:30:00-08:00 => 2017-01-17T10:30:00-08:00
      end
    end

    context "when rolling" do
      let(:date) { "-P2D/-P0D" }

      before { Timecop.freeze("2017-01-30T12:00:00-08:00") }
      after { Timecop.return }

      it "is a SQL fragment" do
        expect(subject).to eq "BETWEEN 1485633600000 AND 1485806400000" # 2017-01-28T12:00:00-08:00 => 2017-01-30T12:00:00-08:00
      end
    end
  end
end
