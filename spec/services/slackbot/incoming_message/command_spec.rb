require "rails_helper"

RSpec.describe Slackbot::IncomingMessage::Command do
  let(:command) { "foo" }
  let(:text) { "bar" }

  subject { described_class.new(command: command, text: text) }

  it_behaves_like :incoming_messages

  describe "validations" do
    it "can be valid" do
      instance = described_class.new(
        command: "/sherlock",
        text: "some text",
        team_id: "123abc",
        response_url: "https://www.example.com",
      )

      expect(instance.valid?).to eq true
    end

    it "expects command to be defined" do
      instance = described_class.new(command: nil)

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Command can't be blank"
    end

    it 'expects command to match "/sherlock"' do
      instance = described_class.new(command: "/not-sherlock")

      expect(instance.valid?).to eq false
      expect(instance.errors.full_messages).to include "Command is invalid"
    end

    # it 'expects text to be defined' do
    #   instance = described_class.new(text: nil)

    #   expect(instance.valid?).to eq false
    #   expect(instance.errors.full_messages).to include "Text can't be blank"
    # end
  end

  describe "#command" do
    it "returns the provided command" do
      expect(subject.command).to eq command
    end
  end

  describe "#text" do
    it "returns the provided text" do
      expect(subject.text).to eq text
    end
  end
end
