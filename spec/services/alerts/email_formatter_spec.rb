require "rails_helper"

RSpec.describe Alerts::EmailFormatter do
  let!(:activation_html_instance) { double call: "activation" }
  let!(:activation_html) do
    stub_const("ActivationHtml", double(new: activation_html_instance))
  end
  let(:alert) do
    double :alert,
           activation: double,
           product: double(query: [{ "user" => [{ 'name': "name", 'value': "Derek" }] }]),
           scope: :user,
           target: target
  end
  let(:fallback_id) { fallback.id }
  let(:fallback) { create :user, email: "fallback@example.com" }
  let(:instance) { described_class.new(alert) }
  let(:sender_id) { user.id }
  let(:target) do
    double :target,
           detail: {
             "content" => content,
             "sender_fallback_id" => fallback_id,
             "sender_id" => sender_id,
             "subject" => "Subject"
           }
  end
  let(:user) { create :user }

  describe "#format_messages" do
    let(:content) do
      {
        "blocks" => [
          {
            "key" => "bok04",
            "text" => "This is a bold, underlined, italic.",
            "type" => "unstyled",
            "depth" => 0,
            "inlineStyleRanges" => [
              { "offset" => 10, "length" => 4, "style" => "BOLD" },
              { "offset" => 16, "length" => 10, "style" => "UNDERLINE" },
              { "offset" => 28, "length" => 6, "style" => "ITALIC" }
            ],
            "entityRanges" => [],
            "data" => {}
          },
          {
            "key" => "9te8j",
            "text" => "Linked",
            "type" => "unstyled",
            "depth" => 0,
            "inlineStyleRanges" => [],
            "entityRanges" => [{ "offset" => 0, "length" => 6, "key" => 0 }],
            "data" => {}
          },
          {
            "key" => "2fqum",
            "text" => "List",
            "type" => "unordered-list-item",
            "depth" => 0,
            "inlineStyleRanges" => [],
            "entityRanges" => [],
            "data" => {}
          },
          {
            "key" => "2v9un",
            "text" => "Two",
            "type" => "unordered-list-item",
            "depth" => 0,
            "inlineStyleRanges" => [],
            "entityRanges" => [],
            "data" => {}
          },
          {
            "key" => "2hleu",
            "text" => "Ordered",
            "type" => "ordered-list-item",
            "depth" => 0,
            "inlineStyleRanges" => [],
            "entityRanges" => [],
            "data" => {}
          },
          {
            "key" => "bvi6j",
            "text" => "And",
            "type" => "ordered-list-item",
            "depth" => 0,
            "inlineStyleRanges" => [],
            "entityRanges" => [],
            "data" => {}
          },
          {
            "key" => "24o0b",
            "text" => "Hi {{user.name}}, welcome to Sherlock.",
            "type" => "unstyled",
            "depth" => 0,
            "inlineStyleRanges" => [],
            "entityRanges" => [{ "offset" => 3, "length" => 9, "key" => 1 }],
            "data" => {}
          }
        ],
        "entityMap" => {
          "0" => {
            "type" => "LINK",
            "mutability" => "MUTABLE",
            "data" => {
              "href" => "https://google.com/", "url" => "https://google.com/"
            }
          },
          "1" => {
            "type" => "EMAIL-DATA", "mutability" => "IMMUTABLE", "data" => {}
          }
        }
      }
    end

    let(:users) do
      [{ id: 1, display_name: "Derek", email: "recipient@example.com" }]
    end

    let(:email) { instance.format_messages(users)[0] }

    it "sets the subject" do
      expect(email[:subject]).to eq "Subject"
    end

    it "sets the body" do
      expect(
        email[:body]
      ).to eq %(<div>This is a <span style="font-weight: bold;">bold</span>, <span style="text-decoration: underline;">underlined</span>, <span style="font-style: italic;">italic</span>.</div><div>\n<a href="https://google.com/" class="text-sherlockBlue underline">Linked</a></div><ul class="list-disc">\n<li>List</li>\n<li>Two</li>\n</ul><ol class="list-decimal">\n<li>Ordered</li>\n<li>And</li>\n</ol><div>Hi Derek, welcome to Sherlock.</div><br /><br /><div></div>)
    end

    it "sets the from email address" do
      expect(email[:from]).to eq user.email
    end

    it "sets the to email address" do
      expect(email[:to]).to eq "recipient@example.com"
    end

    describe "with a signature" do
      let!(:email_signature) do
        create :email_signature, content: signature_content, user: user
      end
      let(:signature_content) do
        {
          "blocks" => [
            {
              "key" => "bok05",
              "text" => "Bye",
              "type" => "unstyled",
              "depth" => 0,
              "inlineStyleRanges" => [],
              "entityRanges" => [],
              "data" => {}
            }
          ],
          "entityMap" => {}
        }
      end

      it "adds the signature to the end of the body" do
        expect(
          email[:body]
        ).to eq %(<div>This is a <span style="font-weight: bold;">bold</span>, <span style="text-decoration: underline;">underlined</span>, <span style="font-style: italic;">italic</span>.</div><div>\n<a href="https://google.com/" class="text-sherlockBlue underline">Linked</a></div><ul class="list-disc">\n<li>List</li>\n<li>Two</li>\n</ul><ol class="list-decimal">\n<li>Ordered</li>\n<li>And</li>\n</ol><div>Hi Derek, welcome to Sherlock.</div><br /><br /><div><div>Bye</div></div>)
      end
    end

    describe "formatting accounts" do
      let(:accounts) { [{ id: 1, contact_email: "user@example.com" }] }
      let(:email) { instance.format_messages(accounts)[0] }

      it "sets the correct `to` address" do
        expect(email[:to]).to eq "user@example.com"
      end
    end

    describe "when the sender is the owner" do
      let(:sender_id) { "owner" }
      let(:users) do
        [{ id: 1, display_name: "Derek", email: "recipient@example.com", owner_email: "owner@example.com" }]
      end
      let!(:user) { create :user, email: "owner@example.com" }

      it "sets the correct `from` address" do
        expect(email[:from]).to eq "owner@example.com"
      end

      describe "but the owner_email is not set" do
        let(:users) do
          [{ id: 1, display_name: "Derek", email: "recipient@example.com", owner_email: nil }]
        end

        it "uses the fallback sender ID for the `from` address" do
          expect(email[:from]).to eq "fallback@example.com"
        end
      end
    end
  end
end
