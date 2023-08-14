require "rails_helper"

RSpec.describe Query::FrequencyOverTime do
  let(:another_user) do
    fixtures
      .user(2)
      .traits(email: "test2@example.com")
      .profiles(profile)
  end
  let(:default_params) { { days_ago: 2, include_user_details: true, lookback: 1, profile_id: profile.id } }
  let(:params) { default_params }
  let(:profile) { fixtures.profile(1) }
  let(:user) do
    fixtures
      .user(1)
      .traits(email: "test1@example.com")
      .profiles(profile)
  end

  subject { factory.frequency_over_time(params).all }

  describe "with no events tracked" do
    it "returns a list of 0 days" do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 0, "days_active" => 0, "emails" => nil, "user_ids" => nil },
        { "days_ago" => 1, "count" => 0, "days_active" => 0, "emails" => nil, "user_ids" => nil }
      ]
    end
  end

  describe "with a single event in the score lookback period" do
    before do
      user.events_by_day(visited_site: [-1])
    end

    it "returns the count per day, along with a list of emails" do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 0, "days_active" => 0, "emails" => nil, "user_ids" => nil },
        { "days_ago" => 1, "count" => 1, "days_active" => 1, "emails" => "test1@example.com", "user_ids" => user.id.to_s }
      ]
    end

    describe "and another event outside the lookback period" do
      before do
        user.events_by_day(visited_site: [-2])
      end

      it "only counts events in the lookback period" do
        is_expected.to eq [
          { "days_ago" => 0, "count" => 0, "days_active" => 0, "emails" => nil, "user_ids" => nil },
          { "days_ago" => 1, "count" => 1, "days_active" => 1, "emails" => "test1@example.com", "user_ids" => user.id.to_s }
        ]
      end
    end
  end

  describe "with two users completing the same event in the score lookback period" do
    before do
      user.events_by_day(visited_site: [-1])
      another_user.events_by_day(visited_site: [-1])
    end

    it "returns the count per day, along with a list of emails" do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 0, "days_active" => 0, "emails" => nil, "user_ids" => nil },
        {
          "days_ago" => 1,
          "count" => 2,
          "days_active" => 1,
          "emails" => "test1@example.com,test2@example.com",
          "user_ids" => [user.id, another_user.id].sort.join(",")
        }
      ]
    end
  end

  describe "with two users completing the same event on different days" do
    before do
      user.events_by_day(visited_site: [-1])
      another_user.events_by_day(visited_site: [0])
    end

    it "returns the count per day, along with a list of emails" do
      is_expected.to eq [
        {
          "days_ago" => 0,
          "count" => 1,
          "days_active" => 1,
          "emails" => "test2@example.com",
          "user_ids" => another_user.id.to_s
        },
        {
          "days_ago" => 1,
          "count" => 1,
          "days_active" => 1,
          "emails" => "test1@example.com",
          "user_ids" => user.id.to_s
        }
      ]
    end

    describe "filtering by user_id" do
      let(:params) { default_params.merge(user_id: user.id) }

      it "only returns data for the matching user" do
        is_expected.to eq [
          { "days_ago" => 0, "count" => 0, "days_active" => 0, "emails" => nil, "user_ids" => nil },
          {
            "days_ago" => 1,
            "count" => 1,
            "days_active" => 1,
            "emails" => "test1@example.com",
            "user_ids" => user.id.to_s
          }
        ]
      end
    end
  end

  describe "with two users associated with different groups completing the same event" do
    let(:group) { fixtures.group("acme") }
    let(:params) { default_params.merge(group_id: group.id) }

    before do
      user.group(group)
      another_user.group("another-group")
      user.events_by_day(visited_site: [-1])
      another_user.events_by_day(visited_site: [-1])
    end

    it "only returns the matching group data" do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 0, "days_active" => 0, "emails" => nil, "user_ids" => nil },
        { "days_ago" => 1, "count" => 1, "days_active" => 1, "emails" => "test1@example.com", "user_ids" => user.id.to_s }
      ]
    end

    describe "filtering by user and group" do
      let(:params) do
        default_params.merge(group_id: group.id, user_id: another_user.id)
      end

      it "ignores the group and returns the matching user data" do
        is_expected.to eq [
          { "days_ago" => 0, "count" => 0, "days_active" => 0, "emails" => nil, "user_ids" => nil },
          { "days_ago" => 1, "count" => 1, "days_active" => 1, "emails" => "test2@example.com", "user_ids" => another_user.id.to_s }
        ]
      end
    end
  end

  describe "with events that are in the score lookback period but exceed the days_ago window" do
    let(:params) { default_params.merge(days_ago: 2, lookback: 2) }

    before do
      user.events_by_day(visited_site: [-1])
      another_user.events_by_day(visited_site: [-3])
    end

    it "returns the count per day, along with a list of emails" do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 1, "days_active" => 1, "emails" => "test1@example.com", "user_ids" => user.id.to_s },
        { "days_ago" => 1, "count" => 1, "days_active" => 1, "emails" => "test1@example.com", "user_ids" => user.id.to_s },
        { "days_ago" => 2, "count" => 1, "days_active" => 1, "emails" => "test2@example.com", "user_ids" => another_user.id.to_s }
      ]
    end
  end

  describe "with multiple users triggering events on the same day" do
    let(:params) { default_params.merge(days_ago: 2, lookback: 2) }

    before do
      user.events_by_day(visited_site: [0, -2, -3])
      another_user.events_by_day(visited_site: [0])
    end

    it "returns the count per day, along with a list of emails" do
      is_expected.to eq [
        { "days_ago" => 0, "count" => 2, "days_active" => 1, "emails" => "test1@example.com,test2@example.com", "user_ids" => [user.id, another_user.id].sort.join(",") },
        { "days_ago" => 1, "count" => 1, "days_active" => 1, "emails" => "test1@example.com", "user_ids" => user.id.to_s },
        { "days_ago" => 2, "count" => 1, "days_active" => 2, "emails" => "test1@example.com", "user_ids" => user.id.to_s }
      ]
    end
  end
end
