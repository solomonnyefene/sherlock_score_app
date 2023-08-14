require "rails_helper"

RSpec.describe Slackbot::IncomingMessage::Webhook do
  let(:team_id) { "foo" }
  let(:event) { { foo: "bar" } }
  let(:url) { "https://www.example.com" }
  let(:callback_id) { "abc123" }
  let(:payload) do
    {
      callback_id: callback_id,
      response_url: url,
      team: {
        id: team_id
      }
    }.to_json
  end

  subject do
    described_class.new(payload: payload, event: event)
  end

  describe "validations" do
    it "can be valid" do
      instance = described_class.new(payload: payload, event: event)

      expect(instance.valid?).to eq true
    end

    it "expects team_id to be defined" do
      instance = described_class.new(payload: {}.to_json)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Team can't be blank"
    end

    it "expects response_url to be defined" do
      instance = described_class.new(payload: {}.to_json)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Url can't be blank"
    end

    it "expects payload to be defined" do
      instance = described_class.new(payload: nil)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Payload can't be blank"
    end

    # it 'expects event to be defined' do
    #   instance = described_class.new(event: nil)

    #   expect(instance.valid?).to eq false
    #   expect(instance.errors.full_messages).to include "Event can't be blank"
    # end

    it "expects callback ID to be defined" do
      instance = described_class.new(payload: {}.to_json)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Callback can't be blank"
    end
  end

  describe "#payload" do
    it "returns the provided payload" do
      expect(subject.payload).to eq Oj.load(payload, symbol_keys: true)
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

  describe "#event" do
    it "returns the provided event" do
      expect(subject.event).to eq event
    end
  end

  describe "#callback_id" do
    it "returns the provided event" do
      expect(subject.callback_id).to eq callback_id
    end
  end
end
