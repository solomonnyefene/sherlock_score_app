require "rails_helper"

RSpec.describe FilterTree::ActivationRateFilter do
  let(:type) { "activation_rate" }

  it_behaves_like :filters

  describe "matching" do
    let(:profile) { fixtures.profile(1) }

    subject do
      raise filter.errors.full_messages.join(", ") unless filter.valid?
      prefix = scope == "user" ? "user" : "group"
      connection.query(filter.sql, *filter.args).pluck("#{prefix}_id").uniq.sort
    end

    let(:filter) do
      described_class.new(type: "activation_rate", profile_id: profile.id, timezone: "UTC", scope: scope, **options)
    end

    let(:options) { {} }

    context "when matching users" do
      let(:scope) { "user" }

      context "when there are no users" do
        it_behaves_like :no_results
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("123", 1) }
        let!(:user2) { fixtures.user("456", 2) }
        let!(:user3) { fixtures.user("789", 3) }

        let!(:score) { create(:score, id: profile.id) }

        context "when there are no activations" do
          it_behaves_like :no_results
        end

        context "when there are activations" do
          let(:activation_scope) { "user" }

          let(:steps) do
            [
              { type: "event", event: "visited_site" },
              { type: "event", event: "ran_report" }
            ]
          end

          let!(:activation) { create(:activation, score: score, scope: activation_scope, steps: steps) }

          context "when the users have not activated" do
            it_behaves_like :no_results
          end

          context "when users have activated" do
            before do
              user1.events_all_time(visited_site: 1)
              user2.events_all_time(visited_site: 1, ran_report: 1)
            end

            it "is a list of users that have partially activated" do
              expect(subject).to eq [1, 2]
            end

            context "when matching users by their activation rate" do
              let(:options) do
                {
                  comparisonMode: "equals",
                  comparisonString: rate
                }
              end

              context "when searching for users with a zero activation rate" do
                let(:rate) { 0 }

                it "is a list of matching users" do
                  expect(subject).to eq [3]
                end
              end

              context "when searching for users with a 50% activation rate" do
                let(:rate) { 50 }

                it "is a list of matching users" do
                  expect(subject).to eq [1]
                end
              end

              context "when searching for users with a 100% activation rate" do
                let(:rate) { 100 }

                it "is a list of matching users" do
                  expect(subject).to eq [2]
                end
              end
            end

            context "when the activations are scoped to accounts" do
              let(:activation_scope) { "account" }

              it_behaves_like :no_results
            end
          end
        end
      end
    end

    context "when matching groups" do
      let(:scope) { "account" }

      context "when there are no groups" do
        it_behaves_like :no_results
      end

      context "when there are groups" do
        let!(:user1) { fixtures.user("123") }
        let!(:user2) { fixtures.user("456") }
        let!(:user3) { fixtures.user("789") }

        let!(:group1) { fixtures.group("acme", 1).users(user1) }
        let!(:group2) { fixtures.group("xyz", 2).users(user2, user3) }
        let!(:group3) { fixtures.group("abc", 3) }

        let!(:score) { create(:score, id: profile.id) }

        context "when there are no activations" do
          it_behaves_like :no_results
        end

        context "when there are activations" do
          let(:activation_scope) { "account" }

          let(:steps) do
            [
              { type: "event", event: "visited_site" },
              { type: "event", event: "ran_report" }
            ]
          end

          let!(:activation) { create(:activation, score: score, scope: activation_scope, steps: steps) }

          context "when the groups have not activated" do
            it_behaves_like :no_results
          end

          context "when groups have activated" do
            before do
              # group1
              user1.events_all_time(visited_site: 1)

              # group2
              user2.events_all_time(visited_site: 1)
              user3.events_all_time(ran_report: 1)
            end

            xit "is a list of groups that have partially activated" do
              expect(subject).to eq [1, 2]
            end

            context "when matching groups by their activation rate" do
              let(:options) do
                {
                  comparisonMode: "equals",
                  comparisonString: rate
                }
              end

              context "when searching for groups with a zero activation rate" do
                let(:rate) { 0 }

                xit "is a list of matching groups" do
                  expect(subject).to eq [3]
                end
              end

              context "when searching for groups with a 50% activation rate" do
                let(:rate) { 50 }

                xit "is a list of matching groups" do
                  expect(subject).to eq [1]
                end
              end

              context "when searching for groups with a 100% activation rate" do
                let(:rate) { 100 }

                xit "is a list of matching groups" do
                  expect(subject).to eq [2]
                end
              end
            end

            context "when the activations are scoped to accounts" do
              let(:activation_scope) { "user" }

              it_behaves_like :no_results
            end
          end
        end
      end
    end
  end
end
