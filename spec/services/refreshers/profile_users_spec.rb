require "rails_helper"

RSpec.describe Refreshers::ProfileUsers do
  let(:refresher) { described_class.new(score, connection) }

  let!(:visited_site) { fixtures.event("visited site") }

  let(:filter) { nil }

  let(:product) { create(:product) }
  let(:score) { create(:score, product: product, filter: filter) }

  let(:profile_users) { fixtures.select(:profile_users, :profile_id, :user_id) }

  let(:profile) { fixtures.profile(score.id) }

  let(:other_profile) { profile.id + 1 }

  describe "#refresh" do
    subject { refresher.refresh }

    context "when there are no users" do
      context "when there no users in the profile previously" do
        it "is a noop" do
          subject

          expect(profile_users).to be_empty
        end
      end

      context "when there were users in the profile previously" do
        before do
          fixtures.insert(:profile_users,
            { profile_id: profile.id, user_id: 1 },
            { profile_id: profile.id, user_id: 2 },
            { profile_id: other_profile, user_id: 3 },
            { profile_id: other_profile, user_id: 4 }
          )
        end

        it "removes users from the profile" do
          subject

          expect(profile_users).to eq [
            { profile_id: other_profile, user_id: 3 },
            { profile_id: other_profile, user_id: 4 }
          ]
        end
      end
    end

    context "when there are users" do
      before do
        fixtures.user("123", id = 1).events_all_time({ visited_site => 1 })
        fixtures.user("456", id = 2)
        fixtures.user("789", id = 3).events_all_time({ visited_site => 10 })
      end

      context "when the score has no filter" do
        it "adds all users to the profile" do
          subject

          expect(profile_users).to eq [
            { profile_id: profile.id, user_id: 1 },
            { profile_id: profile.id, user_id: 2 },
            { profile_id: profile.id, user_id: 3 }
          ]
        end
      end

      context "when the score has a filter" do
        let(:filter) do
          {
            type: "event",
            event: "visited site"
          }
        end

        it "adds matching users to the profile" do
          subject

          expect(profile_users).to eq [
            { profile_id: profile.id, user_id: 1 },
            { profile_id: profile.id, user_id: 3 }
          ]
        end

        context "when there are already rows in the table" do
          before do
            fixtures.insert(:profile_users,
              { profile_id: profile.id, user_id: 2 },
              { profile_id: profile.id, user_id: 3 },
              { profile_id: other_profile, user_id: 3 },
              { profile_id: other_profile, user_id: 4 }
            )
          end

          it "preserves all other profile users" do
            subject

            expect(profile_users).to eq [
              { profile_id: profile.id, user_id: 1 },
              { profile_id: profile.id, user_id: 3 },
              { profile_id: other_profile, user_id: 3 },
              { profile_id: other_profile, user_id: 4 }
            ]
          end
        end
      end
    end
  end
end
