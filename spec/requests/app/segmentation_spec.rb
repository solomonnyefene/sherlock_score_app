require "rails_helper"

RSpec.describe "Segmentation" do
  let!(:event) { fixtures.event("visited site", 1) }
  let!(:score) { create(:score, product: product) }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:user) { create(:user, :registered) }

  describe "/app/scores/{id}/segmentation" do
    let!(:group_trait) { fixtures.group_trait("created_at") }
    let!(:tracked_user) do
      fixtures
        .user("1")
        .calculations(score.id, { score: 0.5 })
        .events_all_time("visited site" => 1)
        .events_by_day("visited site" => -1)
        .group(group)
        .profiles(profile)
        .traits(created_at: "2018-12-01T02:00:00.000Z", name: "John Doe", role: "admin")
    end
    let!(:user_activation) { create(:activation, score: score) }
    let(:get_url) { get url, params: params }
    let(:group) do
      fixtures
        .group("acme")
        .calculations(score.id, { score: 0.5 })
        .traits(account_name: "Acme")
    end
    let(:params) do
      {
        active: "false",
        limit: "2",
        scope: "user",
        segment_id: "0",
        trait_id: trait_id
      }
    end
    let(:profile) { fixtures.profile(score.id).weights("visited site" => 1) }
    let(:trait_id) { user_trait.id }
    let(:url) { "/app/scores/#{score.id}/segmentation" }
    let(:user_trait) { fixtures.user_trait("created_at") }

    describe "when signed in" do
      before { sign_in(user) }

      describe "segmenting by user ID" do
        let(:trait_id) { user_trait.id }

        before { get_url }

        it { expect(json).to include :total, :values }

        describe "values" do
          subject { json[:values] }

          it { should be_an(Array) }
          it { expect(subject.length).to eq 2 }
        end

        describe "first result" do
          subject { json[:values].first }

          xit do
            should include(
              occurrence: 1,
              others: false,
              value: "2018-12-01T02:00:00.000Z"
            )
          end
        end
      end

      describe "with multiple users" do
        let!(:user_a) { fixtures.user("2").profiles(score.id).traits(role: "user") }
        let!(:user_b) { fixtures.user("3").profiles(score.id).traits(role: "user") }
        let!(:user_c) { fixtures.user("4").profiles(score.id).traits(role: "guest") }
        let!(:user_l) { fixtures.user("13").profiles(score.id).traits(role: "admin") }
        let!(:user_m) { fixtures.user("14").profiles(score.id).traits(role: "admin") }
        let(:trait_id) { trait_role.id }
        let(:trait_role) { fixtures.user_trait("role") }
        let(:values) { json[:values] }

        before { get_url }

        subject { values.map { |result| [result[:value], result[:occurrence]] } }

        xit "groups the results into ranges" do
          is_expected.to eq([
            ["admin", 3],
            ["user", 2],
            ["All others", 1]
          ])
        end

        describe "tenure" do
          let(:trait_id) { "tenure" }

          before { get_url }

          xit "groups the results into ranges" do
            is_expected.to include(
              ["1-2 years", 1],
              ["<1 month", 0],
              ["1-3 months", 0],
              ["3 months to 1 year", 0],
              ["2-3 years", 0],
              ["3-4 years", 0],
              ["4-5 years", 0],
              ["Over 5 years", 0]
            )
          end
        end

        describe "score" do
          let(:trait_id) { "score" }

          before { get_url }

          it "groups the results into ranges" do
            is_expected.to eq([
              ["0", 5],
              ["26 to 50", 1],
              ["1 to 25", 0],
              ["51 to 75", 0],
              ["Above 75", 0]
            ])
          end
        end

        describe "activation" do
          let(:trait_id) { "activation" }

          before { get_url }

          it "groups the results into ranges" do
            is_expected.to eq([
              ["0%", 5],
              ["100%", 1]
            ])
          end
        end
      end
    end
  end
end
