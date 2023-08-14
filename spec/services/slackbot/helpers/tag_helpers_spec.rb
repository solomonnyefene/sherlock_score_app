require "rails_helper"

RSpec.describe Slackbot::Helpers::TagHelpers do
  before do
    class DummyClass
      extend Slackbot::Helpers::TagHelpers
    end
  end

  describe "#button" do
    let(:name) { "bar" }
    let(:text) { "Foo" }
    let(:value) { "foo" }

    subject do
      DummyClass.button(name: name, text: text, value: value)
    end

    it "generates the JSON that the slack API uses for a button" do
      expect(subject).to eq(
        type: "button",
        name: name,
        text: text,
        value: value
      )
    end
  end

  describe "#button_list" do
    let(:id) { "123abc" }
    let(:name) { "bar" }
    let(:text) { "Foo" }
    let(:value) { "foo" }

    subject do
      DummyClass.button_list(
        id: id,
        name: name,
        text: text,
        options: [
          { text: text, value: value },
          { text: text, value: value },
        ]
      )
    end

    it "generates the JSON that the slack API uses for a list of buttons" do
      expect(subject).to eq(
        text: text,
        fallback: "Upgrade your Slack client to use messages like these.",
        callback_id: id,
        color: "#3AA3E3",
        attachment_type: "default",
        actions: [
          {
            type: "button",
            name: name,
            text: text,
            value: value
          },
          {
            type: "button",
            name: name,
            text: text,
            value: value
          }
        ]
      )
    end
  end
end
