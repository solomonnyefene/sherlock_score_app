require "rails_helper"

RSpec.describe Query::EventsOverTime do
  let(:profile) { fixtures.profile(1) }

  let(:visited_site) { fixtures.event(:visited_site) }

  subject do
    factory.events_over_time(
      profile_id: profile.id,
      event_id: visited_site.id,
      timezone: "UTC",
      include: include,
      **options,
    ).map(&:symbolize_keys)
  end

  let(:options) { {} }

  let(:include) do
    {
      days_ago: true,
      count: true,
      user_count: true,
      group_count: true
    }
  end

  context "when there are no users" do
    it_behaves_like :no_results
  end

  context "when there are users" do
    let(:user1) { fixtures.user("alice@acme.com") }
    let(:user2) { fixtures.user("bob@facebook.com") }
    let(:user3) { fixtures.user("charlie@facebook.com") }
    let(:user4) { fixtures.user("dan@gmail.com") }

    let(:group1) { fixtures.group("ACME") }
    let(:group2) { fixtures.group("Facebook") }

    before do
      user1.events_by_day(visited_site: [0, -1, -3])
      user2.events_by_day(visited_site: [0, -2, -3])
      user3.events_by_day(visited_site: [0, -2, -5])
      user4.events_by_day(visited_site: [0, -6])

      group1.users(user1)
      group2.users(user2, user3)
    end

    context "when the users are not part of the profile" do
      it_behaves_like :no_results
    end

    context "when the users are part of the profile" do
      before { profile.users(user1, user2, user3, user4) }

      it "is a summary of events over time" do
        expect(subject).to eq [
          {
            days_ago: 0,
            count: 4,
            user_count: 4,
            group_count: 2
          },
          {
            days_ago: 1,
            count: 1,
            user_count: 1,
            group_count: 1
          },
          {
            days_ago: 2,
            count: 2,
            user_count: 2,
            group_count: 1
          },
          {
            days_ago: 3,
            count: 2,
            user_count: 2,
            group_count: 2
          },
          # days_ago=4 is omitted because there was no data
          {
            days_ago: 5,
            count: 1,
            user_count: 1,
            group_count: 1
          },
          {
            days_ago: 6,
            count: 1,
            user_count: 1,
            group_count: 0
          }
        ]
      end

      context "when a lookback is specified" do
        let(:options) { { lookback: 2 } } # up to 2 days ago (including today)

        it "is a summary of events over time" do
          expect(subject).to eq [
            {
              days_ago: 0,
              count: 4,
              user_count: 4,
              group_count: 2
            },
            {
              days_ago: 1,
              count: 1,
              user_count: 1,
              group_count: 1
            },
            {
              days_ago: 2,
              count: 2,
              user_count: 2,
              group_count: 1
            }
          ]
        end
      end

      context "when users are blacklisted" do
        before { [user1, user2, user3].each(&:blacklist) }

        it "omits the users" do
          expect(subject).to eq [
            {
              days_ago: 0,
              count: 1,
              user_count: 1,
              group_count: 0
            },
            {
              days_ago: 6,
              count: 1,
              user_count: 1,
              group_count: 0
            }
          ]
        end
      end

      context "when groups are blacklisted" do
        before { group2.blacklist }

        it "omits the users" do
          expect(subject).to eq [
            {
              days_ago: 0,
              count: 2,
              user_count: 2,
              group_count: 1
            },
            {
              days_ago: 1,
              count: 1,
              user_count: 1,
              group_count: 1
            },
            {
              days_ago: 3,
              count: 1,
              user_count: 1,
              group_count: 1
            },
            {
              days_ago: 6,
              count: 1,
              user_count: 1,
              group_count: 0
            }
          ]
        end
      end
      context "when users are blacklisted" do
        let(:options) { { user_id: user4.id } }

        it "includes data for that user only" do
          expect(subject).to eq [
            {
              days_ago: 0,
              count: 1,
              user_count: 1,
              group_count: 0
            },
            {
              days_ago: 6,
              count: 1,
              user_count: 1,
              group_count: 0
            }
          ]
        end
      end

      context "when filtering by group" do
        let(:options) { { group_id: group1.id } }

        it "includes data for that group only" do
          expect(subject).to eq [
            {
              days_ago: 0,
              count: 1,
              user_count: 1,
              group_count: 1
            },
            {
              days_ago: 1,
              count: 1,
              user_count: 1,
              group_count: 1
            },
            {
              days_ago: 3,
              count: 1,
              user_count: 1,
              group_count: 1
            }
          ]
        end
      end
    end
  end
end
