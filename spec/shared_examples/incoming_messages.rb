RSpec.shared_examples_for :incoming_messages do
  let(:team_id) { "123abc" }
  let(:url) { "https://www.example.com" }

  subject { described_class.new(team_id: team_id, response_url: url) }

  describe "validations" do
    it "expects team_id to be defined" do
      instance = described_class.new(team_id: nil)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Team can't be blank"
    end

    it "expects response_url to be defined" do
      instance = described_class.new(response_url: nil)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Url can't be blank"
    end
  end

  describe "#team_id" do
    it "returns the provided team ID" do
      expect(subject.team_id).to eq team_id
    end
  end

  describe "#url" do
    it "returns the provided response URL" do
      expect(subject.url).to eq url
    end
  end

  describe ".from_message" do
    context "when the raw message includes a payload" do
      let(:raw_message) { { payload: "some sort of payload from slack" } }

      it "returns an incoming webhook" do
        expect(described_class.from_message(raw_message)).to be_a(
          Slackbot::IncomingMessage::Webhook
        )
      end
    end

    context "when the raw message excludes a payload" do
      let(:raw_message) { {} }

      it "returns an incoming command" do
        expect(described_class.from_message(raw_message)).to be_a(
          Slackbot::IncomingMessage::Command
        )
      end
    end
  end
end
