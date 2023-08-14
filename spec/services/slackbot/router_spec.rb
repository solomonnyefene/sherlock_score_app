require "rails_helper"

RSpec.describe Slackbot::Router do
  describe ".match" do
    context "when the request matches no routes" do
      it "falls back to the general help message" do
        expect(Slackbot::Router.match({})).to eq(
          controller: "Slackbot::Controllers::HelpController",
          action: "topics"
        )
      end
    end
  end
end
