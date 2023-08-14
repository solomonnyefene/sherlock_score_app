RSpec.shared_examples_for :filters do
  subject { described_class.new(timezone: "UTC", **attrs) }

  describe "#type" do
    let(:attrs) { { type: "event" } }

    it "returns the given type" do
      expect(subject.type).to eq "event"
    end
  end

  describe "#date_range" do
    let(:attrs) { { dateRange: { type: "preset", preset: "yesterday" } } }

    it "returns a Period" do
      expect(subject.date_range).to be_a FilterTree::Period::Preset
    end
  end

  describe "#to_h" do
    context "when a type is provided" do
      let(:attrs) { { type: "event" } }

      it "includes the type" do
        expect(subject.to_h[:type]).to eq "event"
      end
    end

    context "when a type is omitted" do
      let(:attrs) { {} }

      it "excludes the type" do
        expect(subject.to_h).to_not have_key :type
      end
    end

    context "when a date range is provided" do
      let(:attrs) { { dateRange: { type: "preset", preset: "yesterday" } } }

      it "includes the date range" do
        expect(subject.to_h[:dateRange]).to eq({ type: "preset", preset: "yesterday" }.with_indifferent_access)
      end
    end

    context "when a date range is omitted" do
      let(:attrs) { {} }

      it "excludes the date range" do
        expect(subject.to_h).to_not have_key(:dateRange)
      end
    end
  end

  describe ".from_type" do
    subject { FilterTree::Filter.from_type(type: type, timezone: "UTC") }

    context "when type is event" do
      let(:type) { "event" }

      it "creates an Event Filter" do
        expect(subject).to be_a FilterTree::EventFilter
      end
    end

    context "when type is trait" do
      let(:type) { "trait" }

      it "creates a Trait Filter" do
        expect(subject).to be_a FilterTree::TraitFilter
      end
    end

    context "when type is property" do
      let(:type) { "property" }

      it "creates a Trait Filter" do
        expect(subject).to be_a FilterTree::TraitFilter
      end
    end

    context "when type is and" do
      let(:type) { "and" }

      it "creates a Logical Operator" do
        expect(subject).to be_a FilterTree::LogicalOperator
      end
    end

    context "when type is invalid" do
      let(:type) { "wutang" }

      it "returns a generic filter" do
        expect(subject).to be_a FilterTree::Filter
      end
    end

    context "when type is omitted" do
      subject { FilterTree::Filter.from_type(timezone: "UTC") }

      it "returns a null filter" do
        expect(subject).to be_a FilterTree::NullFilter
      end
    end

    context "when timezone is omitted" do
      it "raises an error" do
        expect { FilterTree::Filter.from_type({}) }.to raise_error ArgumentError, "missing keyword: timezone"
      end
    end
  end
end
