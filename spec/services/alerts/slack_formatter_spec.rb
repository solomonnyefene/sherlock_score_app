require "rails_helper"

RSpec.describe Alerts::SlackFormatter do
  let(:product) { create(:product) }
  let(:score) { create(:score, name: "Best score", product: product) }
  let(:connection_authorization) { create(:connection_authorization, product: product, integration: "slack") }

  let(:segment) do
    create(
      :segment,
      product: product,
      score: score,
      scope: scope,
      name: "Best segment",
      filter_definition: { type: "and", operands: [{ type: "event", event: "visited_site" }] }
    )
  end

  let(:activation) { create(:activation, score: score) }

  let(:alert) do
    create(
      :alert,
      activation: activation,
      activation_filter: activation_filter,
      channel: "slack",
      connection_authorization: connection_authorization,
      custom_filter: custom_filter,
      display_traits: display_traits,
      filter_type: type,
      frequency: frequency,
      name: "Best alert",
      new_user_action: new_user_action,
      product: product,
      scope: scope,
      score: score,
      score_filter: score_filter,
      segment: segment,
      slack_channel_id: "12345"
    )
  end

  let(:type) { "segment" }

  let(:custom_filter) { nil }
  let(:activation_filter) { nil }
  let(:score_filter) { nil }

  let(:new_user_action) { nil }

  let(:scope) { "user" }

  let(:display_traits) { nil }

  let(:app_root) { "https://app.sherlockscore.com" }

  let(:formatter) { described_class.new(alert, app_root) }

  describe "#format_messages" do
    subject { formatter.format_messages(messages) }

    context "when the frequency is realtime" do
      let(:frequency) { "realtime" }

      context "when the alert is filter_type = segment" do
        context "when messages is empty" do
          let(:messages) { [] }

          it "is empty" do
            expect(subject).to eq []
          end
        end

        context "when the segment is user scoped" do
          let(:scope) { "user" }

          let(:messages) do
            [
              {
                id: 23,
                display_name: "foo@example.com",
                score: 0.25,
                email: "foo@example.com",
                group_id: 123,
                group_name: "Example",
                group_url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/123",
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/23"
              },
              {
                id: 45,
                display_name: "Bar",
                score: 0.375,
                score_change: 0.25,
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/45"
              },
            ]
          end

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/23|foo@example.com> entered segment *Best segment* (Best score)",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "*User score:* 25.0 (⬆︎0.0 vs 7d ago)",
                      "*Email address:* foo@example.com",
                      "*Account name:* <https://app.sherlockscore.com/scores/#{score.id}/accounts/123|Example>"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar> entered segment *Best segment* (Best score)",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: "*User score:* 37.5 (⬆︎25.0 vs 7d ago)",
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
            ]
          end
        end

        context "when custom display traits are provided" do
          let(:segment2) do
            create(:segment, product: product, score: score, scope: scope, name: "Good segment")
          end

          before do
            fixtures.user_trait("status", 3)
            fixtures.user_trait("color", 20)
            fixtures.user_trait("other_thing", 111)
          end

          let(:segment1) { create(:segment, product: product) }

          let(:display_traits) do
            %w[
              segments
              first_seen
              last_seen
              adoption_rate_recent
              adoption_rate_overall
              user_trait_3
              user_trait_20
              user_trait_111
            ]
          end

          let(:messages) do
            [
              {
                adoption_rate_overall: 0.5,
                display_name: "Foo",
                id: 23,
                last_seen: 1,
                segments: "#{segment.id},#{segment2.id}",
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/23",
                user_trait_20: "red",
                user_trait_3: "active"
              }
            ]
          end

          xit "formats the messages" do
            expect(subject).to eq [
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/23|Foo> entered segment *Best segment* (Best score)",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "*Segments:* Best segment, Good segment",
                      "*Tenure:* _no value found_",
                      "*Last active:* 1 day ago",
                      "*Adoption rate (recent):* 0%",
                      "*Adoption rate (overall):* 50%",
                      "*Status:* active",
                      "*Color:* red",
                      "*Other_thing:* _no value found_",
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              }
            ]
          end
        end

        context "when the segment is account scoped" do
          let(:scope) { "account" }

          let(:messages) do
            [
              {
                active_users: 3,
                display_name: "Foo",
                id: 23,
                score: 0.25,
                total_users: 5,
                url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/23"
              },
              {
                active_users: 1,
                display_name: "2",
                id: 45,
                score: 0.375,
                score_change: 0.125,
                total_users: 2,
                url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/45"
              },
              {
                active_users: 4,
                display_name: "Bar",
                id: 67,
                score: 0.5,
                score_change: -0.125,
                total_users: 6,
                url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/67"
              },
            ]
          end

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/accounts/23|Foo> entered segment *Best segment* (Best score)",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "*Account score:* 25.0 (⬆︎0.0 vs 7d ago)",
                      "*Active users:* 3",
                      "*Total users:* 5"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/accounts/45|2> entered segment *Best segment* (Best score)",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "*Account score:* 37.5 (⬆︎12.5 vs 7d ago)",
                      "*Active users:* 1",
                      "*Total users:* 2"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/accounts/67|Bar> entered segment *Best segment* (Best score)",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "*Account score:* 50.0 (⬇︎12.5 vs 7d ago)",
                      "*Active users:* 4",
                      "*Total users:* 6"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
            ]
          end

          context "when custom display traits are provided" do
            before do
              fixtures.group_trait("status", 3)
              fixtures.group_trait("color", 20)
              fixtures.group_trait("other_thing", 111)
            end

            let(:display_traits) do
              %w[
                segments
                first_seen
                last_seen
                adoption_rate_recent
                adoption_rate_overall
                active_user_percentage
                group_trait_3
                group_trait_20
                group_trait_111
              ]
            end

            let(:messages) do
              [
                {
                  active_user_percentage: 0.75,
                  adoption_rate_overall: 0.5,
                  adoption_rate_recent: 0.25,
                  display_name: "Foo",
                  first_seen: (Time.now - 1.day).to_i * 1000,
                  group_trait_20: "red",
                  group_trait_3: "active",
                  id: 23,
                  last_seen: 0,
                  url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/23"
                }
              ]
            end

            xit "formats the messages" do
              expect(subject).to eq [
                {
                  text: "<https://app.sherlockscore.com/scores/#{score.id}/accounts/23|Foo> entered segment *Best segment* (Best score)",
                  attachments: [
                    {
                      fallback: "Upgrade your Slack client to use messages like these.",
                      color: "#3686E6",
                      text: [
                        "*Tenure:* 1 day",
                        "*Last active:* today",
                        "*Adoption rate (recent):* 25%",
                        "*Adoption rate (overall):* 50%",
                        "*Active user percentage:* 75%",
                        "*Status:* active",
                        "*Color:* red",
                        "*Other_thing:* _no value found_",
                      ].join("\n"),
                      mrkdwn: true,
                      mrkdwn_in: %w[text],
                    }
                  ]
                }
              ]
            end
          end
        end

        describe "when last_seen is date object" do
          let(:display_traits) { [:last_seen] }
          let(:messages) do
            [
              {
                id: 23,
                display_name: "Foo",
                last_seen: 1.day.ago,
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/23"
              }
            ]
          end

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/23|Foo> entered segment *Best segment* (Best score)",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: "*Last active:* 1 day ago",
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              }
            ]
          end
        end
      end

      context "when the alert is filter_type = custom" do
        let(:type) { "custom" }

        let(:custom_filter) do
          {
            type: "and",
            operands: [
              {
                type: "activation_rate",
                profile_id: score.id
              }
            ]
          }
        end

        context "when the segment is user scoped" do
          let(:scope) { "user" }

          let(:messages) do
            [
              {
                id: 45,
                display_name: "Bar",
                score: 0.375,
                score_change: 0.25,
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/45"
              }
            ]
          end

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar> triggered alert *Best alert*",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: "*User score:* 37.5 (⬆︎25.0 vs 7d ago)",
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              }
            ]
          end
        end
      end

      context "when the alert is filter_type = activation_rate" do
        let(:type) { "activation_rate" }

        let(:activation_filter) do
          {
            comparison_mode: "greater_than_or_equal_to",
            comparison_string: "100",
            profile_id: score.id,
            type: "activation_rate"
          }
        end

        context "when messages is empty" do
          let(:messages) { [] }

          it "is empty" do
            expect(subject).to eq []
          end
        end

        context "when the segment is user scoped" do
          let(:scope) { "user" }

          let(:messages) do
            [
              {
                activation_rate: 1.0,
                display_name: "foo@example.com",
                email: "foo@example.com",
                group_name: "Example",
                group_url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/123",
                id: 23,
                name: "foo@example.com",
                score: 0.25,
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/23"
              },
              {
                activation_rate: 0.75,
                display_name: "Bar",
                id: 45,
                score: 0.375,
                score_change: 0.25,
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/45"
              },
            ]
          end

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/23|foo@example.com> reached *100% activation*",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "*Activation:* 100%",
                      "*User score:* 25.0 (⬆︎0.0 vs 7d ago)",
                      "*Email address:* foo@example.com",
                      "*Account name:* <https://app.sherlockscore.com/scores/#{score.id}/accounts/123|Example>"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar> reached *100% activation*",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "*Activation:* 75%",
                      "*User score:* 37.5 (⬆︎25.0 vs 7d ago)"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
            ]
          end
        end
      end

      context "when the alert is filter_type = score" do
        let(:type) { "score" }

        let(:score_filter) do
          {
            comparison_mode: comparison_mode,
            comparison_string: "20",
            profile_id: score.id,
            score_id: score.id,
            type: filter_type
          }.merge(filter_options)
        end

        let(:filter_options) { {} }

        context "when the filter is a score filter" do
          let(:filter_type) { "score" }

          context "when the segment is user scoped" do
            let(:scope) { "user" }

            let(:messages) do
              [
                {
                  id: 45,
                  display_name: "Bar",
                  score: 0.375,
                  score_change: 0.25,
                  url: "https://app.sherlockscore.com/scores/#{score.id}/users/45"
                }
              ]
            end

            context "when the comparison mode is greater_than_or_equal_to" do
              let(:comparison_mode) { "greater_than" }

              it "formats the messages" do
                expect(subject).to eq [
                  {
                    text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar> rose above ⬆*20*",
                    attachments: [
                      {
                        fallback: "Upgrade your Slack client to use messages like these.",
                        color: "#3686E6",
                        text: "*User score:* 37.5 (⬆︎25.0 vs 7d ago)",
                        mrkdwn: true,
                        mrkdwn_in: %w[text],
                      }
                    ]
                  }
                ]
              end
            end

            context "when the comparison mode is less_than_or_equal_to" do
              let(:comparison_mode) { "less_than" }

              it "formats the messages" do
                expect(subject).to eq [
                  {
                    text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar> dropped below ⬇*20*",
                    attachments: [
                      {
                        fallback: "Upgrade your Slack client to use messages like these.",
                        color: "#3686E6",
                        text: "*User score:* 37.5 (⬆︎25.0 vs 7d ago)",
                        mrkdwn: true,
                        mrkdwn_in: %w[text],
                      }
                    ]
                  }
                ]
              end
            end
          end
        end

        context "when the filter is a score_trend filter" do
          let(:filter_type) { "score_trend" }

          context "when the segment is user scoped" do
            let(:scope) { "user" }

            let(:messages) do
              [
                {
                  id: 45,
                  display_name: "Bar",
                  score: 0.375,
                  score_change: 0.25,
                  url: "https://app.sherlockscore.com/scores/#{score.id}/users/45"
                }
              ]
            end

            context "when the comparison mode is greater_than_or_equal_to" do
              let(:comparison_mode) { "greater_than_or_equal_to" }

              it "formats the messages" do
                expect(subject).to eq [
                  {
                    text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar> increased by ⬆*20* vs *7 days ago*",
                    attachments: [
                      {
                        fallback: "Upgrade your Slack client to use messages like these.",
                        color: "#3686E6",
                        text: "*User score:* 37.5 (⬆︎25.0 vs 7d ago)",
                        mrkdwn: true,
                        mrkdwn_in: %w[text],
                      }
                    ]
                  }
                ]
              end

              context "when the filter is negated" do
                let(:filter_options) { { negate: true } }

                it "formats the messages" do
                  expect(subject).to eq [
                    {
                      text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar> decreased by ⬇*20* vs *7 days ago*",
                      attachments: [
                        {
                          fallback: "Upgrade your Slack client to use messages like these.",
                          color: "#3686E6",
                          text: "*User score:* 37.5 (⬆︎25.0 vs 7d ago)",
                          mrkdwn: true,
                          mrkdwn_in: %w[text],
                        }
                      ]
                    }
                  ]
                end
              end

              context "when the filter has a custom comparison point" do
                let(:filter_options) { { compare_to: 1 } }

                it "formats the messages" do
                  expect(subject).to eq [
                    {
                      text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar> increased by ⬆*20* vs *1 day ago*",
                      attachments: [
                        {
                          fallback: "Upgrade your Slack client to use messages like these.",
                          color: "#3686E6",
                          text: "*User score:* 37.5 (⬆︎25.0 vs 7d ago)",
                          mrkdwn: true,
                          mrkdwn_in: %w[text],
                        }
                      ]
                    }
                  ]
                end
              end
            end
          end
        end
      end

      context "when the alert is filter_type = new_account" do
        let(:type) { "new_account" }
        let(:scope) { "account" }

        let(:messages) do
          [
            {
              id: 23,
              display_name: "Foo",
              score: 0.25,
              active_users: 3,
              total_users: 5,
              url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/23"
            },
            {
              id: 45,
              display_name: "2",
              tracking_id: "2",
              score: 0.375,
              score_change: 0.125,
              active_users: 1,
              total_users: 2,
              url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/45"
            }
          ]
        end

        it "formats the messages" do
          expect(subject).to eq [
            {
              text: "<https://app.sherlockscore.com/scores/#{score.id}/accounts/23|Foo> signed up as a new account",
              attachments: [
                {
                  fallback: "Upgrade your Slack client to use messages like these.",
                  color: "#3686E6",
                  text: [
                    "*Account score:* 25.0 (⬆︎0.0 vs 7d ago)",
                    "*Active users:* 3",
                    "*Total users:* 5"
                  ].join("\n"),
                  mrkdwn: true,
                  mrkdwn_in: %w[text],
                }
              ]
            },
            {
              text: "<https://app.sherlockscore.com/scores/#{score.id}/accounts/45|2> signed up as a new account",
              attachments: [
                {
                  fallback: "Upgrade your Slack client to use messages like these.",
                  color: "#3686E6",
                  text: [
                    "*Account score:* 37.5 (⬆︎12.5 vs 7d ago)",
                    "*Active users:* 1",
                    "*Total users:* 2"
                  ].join("\n"),
                  mrkdwn: true,
                  mrkdwn_in: %w[text],
                }
              ]
            },
          ]
        end
      end

      context "when the alert is filter_type = new_user" do
        let(:type) { "new_user" }
        let(:scope) { "user" }

        let(:messages) do
          [
            {
              active_users: 3,
              display_name: "Foo",
              id: 23,
              score: 0.25,
              total_users: 5,
              url: "https://app.sherlockscore.com/scores/#{score.id}/users/23"
            },
            {
              active_users: 1,
              display_name: "2",
              id: 45,
              score: 0.375,
              score_change: 0.125,
              total_users: 2,
              url: "https://app.sherlockscore.com/scores/#{score.id}/users/45"
            }
          ]
        end

        context "when the action is signed_up" do
          let(:new_user_action) { "signed_up" }

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/23|Foo> signed up as a new user",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: "*User score:* 25.0 (⬆︎0.0 vs 7d ago)",
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|2> signed up as a new user",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: "*User score:* 37.5 (⬆︎12.5 vs 7d ago)",
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
            ]
          end
        end

        context "when the action is joined_at" do
          let(:new_user_action) { "joined_account" }

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/23|Foo> joined an account",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: "*User score:* 25.0 (⬆︎0.0 vs 7d ago)",
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
              {
                text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|2> joined an account",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: "*User score:* 37.5 (⬆︎12.5 vs 7d ago)",
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              },
            ]
          end
        end
      end
    end

    context "when the frequency is daily" do
      let(:frequency) { "daily" }

      context "when the alert is filter_type = segment" do
        context "when messages is empty" do
          let(:messages) { [] }

          it "is empty" do
            expect(subject).to eq []
          end
        end

        context "when the segment is user scoped" do
          let(:scope) { "user" }

          let(:messages) do
            [
              {
                id: 45,
                display_name: "Bar",
                score: 0.375,
                score_change: 0.25,
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/45"
              }
            ]
          end

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "1 user entered segment *Best segment* (Best score)",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar>'s score: 37.5 (⬆︎25.0 vs 7d ago)",
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              }
            ]
          end
        end

        context "when the segment is account scoped" do
          let(:scope) { "account" }

          let(:messages) do
            [
              {
                active_users: 3,
                display_name: "Foo",
                id: 23,
                score: 0.25,
                total_users: 5,
                url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/23"
              },
              {
                active_users: 1,
                display_name: "2",
                id: 45,
                score: 0.375,
                score_change: 0.125,
                total_users: 2,
                url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/45"
              },
              {
                active_users: 4,
                display_name: "Bar",
                id: 67,
                score: 0.5,
                score_change: -0.125,
                total_users: 6,
                url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/67"
              }
            ]
          end

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "3 accounts entered segment *Best segment* (Best score)",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "<https://app.sherlockscore.com/scores/#{score.id}/accounts/23|Foo>'s score: 25.0 (⬆︎0.0 vs 7d ago)",
                      "<https://app.sherlockscore.com/scores/#{score.id}/accounts/45|2>'s score: 37.5 (⬆︎12.5 vs 7d ago)",
                      "<https://app.sherlockscore.com/scores/#{score.id}/accounts/67|Bar>'s score: 50.0 (⬇︎12.5 vs 7d ago)"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              }
            ]
          end
        end
      end

      context "when the alert is filter_type = new_account" do
        let(:type) { "new_account" }
        let(:scope) { "account" }

        let(:messages) do
          [
            {
              active_users: 3,
              display_name: "Foo",
              id: 23,
              score: 0.25,
              total_users: 5,
              url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/23"
            },
            {
              active_users: 1,
              display_name: "2",
              id: 45,
              score: 0.375,
              score_change: 0.125,
              total_users: 2,
              url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/45"
            }
          ]
        end

        it "formats the messages" do
          expect(subject).to eq [
            {
              text: "2 new accounts signed up",
              attachments: [
                {
                  fallback: "Upgrade your Slack client to use messages like these.",
                  color: "#3686E6",
                  text: [
                    "<https://app.sherlockscore.com/scores/#{score.id}/accounts/23|Foo>",
                    "<https://app.sherlockscore.com/scores/#{score.id}/accounts/45|2>"
                  ].join("\n"),
                  mrkdwn: true,
                  mrkdwn_in: %w[text],
                }
              ]
            }
          ]
        end
      end

      context "when the alert is filter_type = new_user" do
        let(:type) { "new_user" }
        let(:scope) { "user" }

        let(:messages) do
          [
            {
              display_name: "Foo",
              group_id: 88,
              group_name: "ACME",
              group_url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/88",
              id: 23,
              score: 0.25,
              url: "https://app.sherlockscore.com/scores/#{score.id}/users/23"
            },
            {
              display_name: "2",
              id: 45,
              score: 0.375,
              score_change: 0.125,
              tracking_id: "2",
              url: "https://app.sherlockscore.com/scores/#{score.id}/users/45"
            }
          ]
        end

        context "when matching users that signed up" do
          let(:new_user_action) { "signed_up" }

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "2 new users signed up",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "<https://app.sherlockscore.com/scores/#{score.id}/users/23|Foo>",
                      "<https://app.sherlockscore.com/scores/#{score.id}/users/45|2>"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              }
            ]
          end
        end

        context "when matching users that joined an account" do
          let(:new_user_action) { "joined_account" }

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "2 new users joined accounts",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "<https://app.sherlockscore.com/scores/#{score.id}/users/23|Foo> joined <https://app.sherlockscore.com/scores/#{score.id}/accounts/88|ACME>",
                      "<https://app.sherlockscore.com/scores/#{score.id}/users/45|2> joined _no value found_"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              }
            ]
          end
        end
      end

      context "when the alert is filter_type = activation_rate" do
        let(:type) { "activation_rate" }

        let(:activation_filter) do
          {
            comparison_mode: "greater_than_or_equal_to",
            comparison_string: "75",
            profile_id: score.id,
            type: "activation_rate"
          }
        end

        context "when messages is empty" do
          let(:messages) { [] }

          it "is empty" do
            expect(subject).to eq []
          end
        end

        context "when the segment is user scoped" do
          let(:scope) { "user" }

          let(:messages) do
            [
              {
                activation_rate: 0.75,
                display_name: "Foo",
                email: "foo@example.com",
                id: 23,
                score: 0.25,
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/23"
              },
              {
                activation_rate: 1.0,
                display_name: "Bar",
                id: 45,
                score: 0.375,
                score_change: 0.25,
                url: "https://app.sherlockscore.com/scores/#{score.id}/users/45"
              },
            ]
          end

          it "formats the messages" do
            expect(subject).to eq [
              {
                text: "2 users reached *75% activation*",
                attachments: [
                  {
                    fallback: "Upgrade your Slack client to use messages like these.",
                    color: "#3686E6",
                    text: [
                      "<https://app.sherlockscore.com/scores/#{score.id}/users/23|Foo>'s activation: 75%",
                      "<https://app.sherlockscore.com/scores/#{score.id}/users/45|Bar>'s activation: 100%"
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ]
              }
            ]
          end
        end
      end
    end
  end
end
