require "rails_helper"

RSpec.describe InternalSegmentTracker do
  let(:response) { double }

  before do
    allow(described_class).to receive(:request).and_return(response)
  end

  describe ".connected_to_segment" do
    subject { described_class.connected_to_segment(user_ids) }

    context "when the list of user IDs is empty" do
      let(:user_ids) { [] }

      it "does not make a request" do
        expect(subject).to be_nil
      end
    end

    context "when there are user IDs" do
      let(:user_ids) { %w(foo@bar.com abc@bar.com) }

      it "makes a request to Segment" do
        expect(subject).to eq response

        expect(described_class).to have_received(:request).with(:post, "v1/batch", {
          batch: [
            {
              type: "track",
              userId: "foo@bar.com",
              event: "Connected to Segment"
            },
            {
              type: "track",
              userId: "abc@bar.com",
              event: "Connected to Segment"
            }
          ]
        })
      end
    end
  end

  describe ".received_data" do
    subject { described_class.received_data(user_ids) }

    context "when the list of user IDs is empty" do
      let(:user_ids) { [] }

      it "does not make a request" do
        expect(subject).to be_nil
      end
    end

    context "when there are user IDs" do
      let(:user_ids) { %w(foo@bar.com abc@bar.com) }

      it "makes a request to Segment" do
        expect(subject).to eq response

        expect(described_class).to have_received(:request).with(:post, "v1/batch", {
          batch: [
            {
              type: "track",
              userId: "foo@bar.com",
              event: "Received Data"
            },
            {
              type: "track",
              userId: "abc@bar.com",
              event: "Received Data"
            }
          ]
        })
      end
    end
  end
end
