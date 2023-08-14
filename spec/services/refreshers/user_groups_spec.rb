require "rails_helper"

RSpec.describe Refreshers::UserGroups do
  let(:id_trait) { "group_id" }

  let(:product) { create(:product, account_id_mapping: id_trait) }

  let(:refresher) { described_class.new(product, connection, full_refresh: full_refresh) }

  let(:full_refresh) { true }

  let(:groups) { fixtures.select(:groups, :id, :tracking_id) }
  let(:user_groups) { fixtures.select(:user_groups, :user_id, :group_id) }

  describe "#refresh" do
    subject { refresher.refresh }

    let!(:user1) { fixtures.user("123", id = 1) }
    let!(:user2) { fixtures.user("456", id = 2) }
    let!(:user3) { fixtures.user("789", id = 3) }
    let!(:user4) { fixtures.user("000", id = 4) }
    let!(:user5) { fixtures.user("012", id = 5) }
    let!(:user6) { fixtures.user("023", id = 6) }

    let!(:group1) { fixtures.group("abc", id = 10) }
    let!(:group2) { fixtures.group("xyz", id = 20) }

    context "when there are no users with the trait" do
      context "when there are no users assigned to groups" do
        it "is a noop" do
          subject

          expect(user_groups).to be_empty
        end
      end

      context "when there are users assigned to groups" do
        before { group1.users(user1, user2) }

        it "empties the user_groups table" do
          subject

          expect(user_groups).to be_empty
        end
      end
    end

    context "when there are users with the trait" do
      before do
        user1.traits(group_id: "abc")
        user2.traits(group_id: "abc")
        user3.traits(group_id: "xyz")
        user4.traits(group_id: "foobar") # group does not exist
        user5.traits(group_id: "foobar") # group does not exist
        user6.traits(group_id: "barfoo") # group does not exist

        # add implicit groups from a previous run
        fixtures.insert(:groups,
          { id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID, tracking_id: "foobar" },
          { id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID + 1, tracking_id: "lololololololol" },
        )

        # add group associations from a previous run
        group2.users(user1, user2, user3, user4)
      end

      context "when doing a full refresh" do
        it "creates implicit groups, clearing out any existing implicit groups" do
          subject

          expect(groups).to eq [
            { id: 10, tracking_id: "abc" },
            { id: 20, tracking_id: "xyz" },

            # existing entries are removed, and new implicit groups start from id = MIN_IMPLICIT_GROUP_ID
            { id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID, tracking_id: "foobar" },
            { id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID + 1, tracking_id: "barfoo" },
          ]
        end

        it "assigns users to existing groups according to the configured trait" do
          subject

          expect(user_groups).to eq [
            { user_id: 1, group_id: 10 },
            { user_id: 2, group_id: 10 },
            { user_id: 3, group_id: 20 },
            { user_id: 4, group_id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID },
            { user_id: 5, group_id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID },
            { user_id: 6, group_id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID + 1 },
          ]
        end
      end

      context "when doing a partial, periodic refresh" do
        let(:full_refresh) { false }

        it "creates implicit groups" do
          subject

          expect(groups).to eq [
            { id: 10, tracking_id: "abc" },
            { id: 20, tracking_id: "xyz" },

            # existing entries are retained:
            { id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID, tracking_id: "foobar" },
            { id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID + 1, tracking_id: "lololololololol" },

            # new implicit groups are added, starting at id = MAX(id) + 1:
            # NB: id = (MIN_IMPLICIT_GROUP_ID + 2) is wasted via an INSERT IGNORE .. 'foobar' which already exists
            { id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID + 3, tracking_id: "barfoo" },
          ]
        end

        it "assigns users to existing groups according to the configured trait" do
          subject

          expect(user_groups).to eq [
            { user_id: 1, group_id: 10 },
            { user_id: 2, group_id: 10 },
            { user_id: 3, group_id: 20 },
            { user_id: 4, group_id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID },
            { user_id: 5, group_id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID },
            { user_id: 6, group_id: Refreshers::UserGroups::MIN_IMPLICIT_GROUP_ID + 3 },
          ]
        end
      end
    end
  end
end
