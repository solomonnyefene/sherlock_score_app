require "rails_helper"

RSpec.describe Query::GroupSummary do
  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe "legacy accessors" do
    let(:profile) { fixtures.profile(1) }

    describe "#group_stats" do
      let(:lookback) { 7 }
      let(:options) { {} }

      def round(f)
        f.round(4)
      end

      subject do
        results = factory.group_summary(
          profile_only: true,
          profile_id: profile.id,
          segment_id: options[:segment_id],
          active: options[:active_groups],
          adoption_lookback: lookback,
          timezone: "UTC",
          include: {
            active_groups: true,
            active_groups_yesterday: true,
            avg_active_users: true,
            avg_active_users_percentage: true,
            avg_active_users_percentage_yesterday: true,
            avg_active_users_yesterday: true,
            avg_adoption_rate: true,
            avg_overall_adoption_rate: true,
            avg_score: true,
            avg_score_yesterday: true,
            total_groups: true
          }
        ).first&.symbolize_keys

        results.each do |key, value|
          if value.is_a?(BigDecimal)
            value = value.to_f
          end
          if value.is_a?(Float)
            value = round(value)
          end
          results[key] = value
        end
      end

      let(:empty_stats) do
        {
          active_groups: 0,
          active_groups_yesterday: 0,
          avg_active_users: 0.0,
          avg_active_users_percentage: 0.0,
          avg_active_users_percentage_yesterday: 0.0,
          avg_active_users_yesterday: 0.0,
          avg_adoption_rate: 0.0,
          avg_overall_adoption_rate: 0.0,
          avg_score: 0.0,
          avg_score_yesterday: 0.0,
          total_groups: 0
        }
      end

      it { should eq empty_stats }

      context "when there are groups" do
        let!(:group1) { fixtures.group("acme") }
        let!(:group2) { fixtures.group("xyz") }
        let!(:group3) { fixtures.group("abc") }

        it { should eq empty_stats }

        context "when there are users" do
          let!(:user1) { fixtures.user("123") }
          let!(:user2) { fixtures.user("456") }
          let!(:user3) { fixtures.user("789") }
          let!(:user4) { fixtures.user("000") }
          let!(:user5) { fixtures.user("012") }
          let!(:user6) { fixtures.user("023") }

          it { should eq empty_stats }

          context "when users belong to groups" do
            before do
              group1.users(user1, user2)
              group2.users(user3, user4)
              group3.users(user5, user6)
            end

            it { should eq empty_stats }

            context "when the users are active" do
              before do
                # group1:
                user1
                  .calculations(profile, score: 0.5, score_yesterday: 0.0, last_seen: 0)
                  .events_by_day(page_view: [0, -1, -3])
                  .events_all_time(page_view: 10, ran_report: 10, signed_up: 10)
                user2
                  .calculations(profile, score: 0.25, score_yesterday: 0.125, last_seen: -1)
                  .events_by_day(ran_report: -1)
                  .events_all_time(page_view: 10)
                group1.calculations(profile, score: 0.375, score_yesterday: 0.125, score_change: 0.25)

                # group2:
                user3
                  .calculations(profile, score: 0.0, score_yesterday: 0.0)
                  .events_by_day(page_view: -1, ran_report: -1, signed_up: -1, last_seen: -1)
                  .events_all_time(page_view: 1, ran_report: 1, signed_up: 1)
                user4
                  .calculations(profile, score: 0.0, score_yesterday: 0.125)
                group2.calculations(profile, score: 0.0, score_yesterday: 0.125, score_change: -0.125)

                # group3:
                user5
                  .calculations(profile, score: 0.125, score_yesterday: 1.0, last_seen: -1)
                  .events_by_day(page_view: -1, signed_up: -1)
                  .events_all_time(page_view: 1, ran_report: 1, signed_up: 1)
                user6
                  .calculations(profile, score: 0.0, score_yesterday: 0.75, last_seen: 0)
                  .events_by_day(page_view: -1, ran_report: -1, signed_up: [0, -8])
                  .events_all_time(page_view: 10, ran_report: 10, signed_up: 10)
                group3.calculations(profile, score: 0.125, score_yesterday: 0.875, score_change: -0.75)
              end

              it { should eq empty_stats }

              context "when the users are part of the profile" do
                before { profile.users(user1, user2, user3, user4, user5, user6) }

                let(:expected_results) do
                  {
                    active_groups: 2,
                    active_groups_yesterday: 3,
                    avg_active_users: 2,                                   # (2+2)/2 -- group2 isn't included
                    avg_active_users_percentage: 1.0,                      # (1+1)/2 -- group2 isn't included
                    avg_active_users_percentage_yesterday: round(2.0 / 3.0), # (0.5+0.5+1)/3
                    avg_active_users_yesterday: round(4.0 / 3.0),            # (2+1+1)/3
                    avg_adoption_rate: round(((2.0 / 3.0) + 1) / 2.0),
                    avg_overall_adoption_rate: 1.0,
                    avg_score: 0.25,                                       # ((0.5+0.25) / 2 + 0.125) / 2 -- group2 isn't included because there were not active users
                    avg_score_yesterday: 0.375,                            # ((1+0.75)/2 + 0.125 + 0.125) / 3
                    total_groups: 3
                  }
                end

                context "when the events are not part of the scoring profile" do
                  it "is group stats" do
                    should eq expected_results.merge(
                      avg_adoption_rate: 0.0,
                      avg_overall_adoption_rate: 0.0
                    )
                  end
                end

                context "when the events are part of the scoring profile" do
                  before { profile.weights(page_view: 1, signed_up: 10, ran_report: 100) }

                  it { should eq expected_results }

                  context "when limiting results to active groups" do
                    let(:options) { { active_groups: true } }

                    it "is active group stats" do
                      should eq(
                        active_groups: 2,
                        active_groups_yesterday: 2,
                        avg_active_users: 2,
                        avg_active_users_percentage: 1.0,
                        avg_active_users_percentage_yesterday: 0.75,
                        avg_active_users_yesterday: 1.5,
                        avg_adoption_rate: round(((2.0 / 3.0) + 1) / 2.0),
                        avg_overall_adoption_rate: 1.0,
                        avg_score: 0.25,
                        avg_score_yesterday: 0.5,
                        total_groups: 2
                      )
                    end
                  end

                  context "when a group is blacklisted" do
                    before { group1.blacklist }

                    it "is omitted" do
                      should eq(
                        active_groups: 1,
                        active_groups_yesterday: 2,
                        avg_active_users: 2.0,
                        avg_active_users_percentage: 1.0,
                        avg_active_users_percentage_yesterday: 0.75,
                        avg_active_users_yesterday: 1.5,
                        avg_adoption_rate: 1.0,
                        avg_overall_adoption_rate: 1.0,
                        avg_score: 0.125,
                        avg_score_yesterday: 0.5,
                        total_groups: 2
                      )
                    end
                  end

                  context "when users are blacklisted" do
                    before do
                      user1.blacklist
                      user2.blacklist
                    end

                    it "they are omitted from results" do
                      should eq(
                        active_groups: 1,
                        active_groups_yesterday: 2,
                        avg_active_users: 2.0,
                        avg_active_users_percentage: 1.0,
                        avg_active_users_percentage_yesterday: 0.75,
                        avg_active_users_yesterday: 1.5,
                        avg_adoption_rate: 1.0,
                        avg_overall_adoption_rate: 1.0,
                        avg_score: 0.125,
                        avg_score_yesterday: 0.5,
                        total_groups: 2
                      )
                    end
                  end

                  context "when limiting results to just a segment" do
                    let(:options) { { segment_id: 23 } }

                    before do
                      group2.segment(profile, 23)
                      group3.segment(profile, 23)
                    end

                    it "they are omitted from results" do
                      should eq(
                        active_groups: 1,
                        active_groups_yesterday: 2,
                        avg_active_users: 2.0,
                        avg_active_users_percentage: 1.0,
                        avg_active_users_percentage_yesterday: 0.75,
                        avg_active_users_yesterday: 1.5,
                        avg_adoption_rate: 1.0,
                        avg_overall_adoption_rate: 1.0,
                        avg_score: 0.125,
                        avg_score_yesterday: 0.5,
                        total_groups: 2
                      )
                    end
                  end
                end
              end
            end
          end
        end
      end
    end

    describe "#count_groups" do
      let(:options) { {} }

      subject do
        factory.group_summary(
          active: options[:active_groups],
          profile_id: profile.id,
          profile_only: true,
          segment_id: options[:segment_id],
          timezone: "UTC",
          include: {
            total_groups: true
          }
        ).pluck_first("total_groups")
      end

      it { should eq 0 }

      context "when there are groups" do
        let!(:group1) { fixtures.group("acme") }
        let!(:group2) { fixtures.group("abc") }
        let!(:group3) { fixtures.group("xyz") }

        it { should eq 0 }

        context "when there are users" do
          let!(:user1) { fixtures.user("123") }
          let!(:user2) { fixtures.user("456") }
          let!(:user3) { fixtures.user("000") }
          let!(:user4) { fixtures.user("010") }

          it { should eq 0 }

          context "when the users belong to groups" do
            before do
              group1.users(user1, user2)
              group2.users(user3)
            end

            it { should eq 0 }

            context "when the users belong to the profile" do
              before do
                user1.profiles(profile)
                user2.profiles(profile)
                user3.profiles(profile)
                user4.profiles(profile)
              end

              it "is the number of groups that have profile users" do
                should eq 2
              end

              context "when only considering active groups" do
                let(:options) { { active_groups: true } }

                it { should eq 0 }

                context "when a group is active" do
                  before { group2.calculations(profile, score: 0.5) } # => only group2 is active

                  it "is the number of active groups" do
                    should eq 1
                  end
                end
              end

              context "when only considering groups from a segment" do
                let(:options) { { segment_id: 23 } }

                it { should eq 0 }

                context "when a group belongs to the segment" do
                  before { group2.segment(profile, 23) }

                  it "is the number of groups in the segment" do
                    should eq 1
                  end
                end
              end

              context "when a group is blacklisted" do
                before { group2.blacklist }

                it "is omitted" do
                  should eq 1
                end
              end

              context "when a user is blacklisted" do
                context "when the user belongs to a group that has other non-blacklisted users" do
                  before { user1.blacklist }

                  it "does not affect count" do
                    should eq 2
                  end
                end

                context "when the user is the only member of a group" do
                  before { user3.blacklist }

                  it "is omitted count" do
                    should eq 1
                  end
                end
              end
            end
          end
        end
      end
    end
  end

  describe "include -> frequency" do
    describe "when a single user has a single tracked event" do
      let!(:user) do
        fixtures
          .user("1")
          .group(group)
          .profiles(profile)
          .events_by_day(page_view: 0)
      end
      let(:default_params) do
        {
          lookback: score.lookback,
          profile_id: score.id,
          include: {
            frequency: true
          }
        }
      end
      let(:group) { fixtures.group("test") }
      let(:params) { default_params }
      let(:profile) { fixtures.profile(score.id) }
      let(:score) { create :score }

      subject { factory.group_summary(params).first["frequency"] }

      it { should eq 1 }
    end

    describe "when two users have multiple tracked events" do
      let!(:another_user) do
        fixtures
          .user("2")
          .group(group_2)
          .profiles(profile)
          .events_by_day(page_view: [-1, -2, -3])
      end
      let!(:user) do
        fixtures
          .user("1")
          .group(group)
          .profiles(profile)
          .events_by_day(page_view: 0)
      end
      let(:default_params) do
        {
          lookback: score.lookback,
          profile_id: score.id,
          include: {
            frequency: true
          }
        }
      end
      let(:group) { fixtures.group("test") }
      let(:group_2) { fixtures.group("test-2") }
      let(:params) { default_params }
      let(:profile) { fixtures.profile(score.id) }
      let(:score) { create :score }

      subject { factory.group_summary(params).first["frequency"] }

      it { should eq 2 }
    end
  end

  describe "include -> avg_activation_steps" do
    describe "with 2 users and some completed activation steps" do
      let!(:activation) do
        create(:activation, score: score, scope: :account, steps: steps)
      end
      let!(:another_user) do
        fixtures
          .user("2")
          .group(another_group)
          .profiles(profile)
          .events_all_time("visited site" => 1)
      end
      let!(:inactive_user) do
        fixtures
          .user("3")
          .group(inactive_group)
          .traits(name: "Inactive User")
          .profiles(profile)
      end
      let!(:score) { create :score }
      let(:another_group) { fixtures.group("another") }
      let(:inactive_group) { fixtures.group("inactive") }
      let(:params) do
        {
          activation_factory: ActivationFactory.new(score.product),
          profile_id: profile.id,
          include: {
            avg_activation_steps: true
          }
        }
      end
      let(:profile) { fixtures.profile(score.id) }
      let(:steps) do
        [
          {
            type: "event",
            event: "visited site"
          },
          {
            type: "event",
            event: "signed_up"
          }
        ]
      end

      subject { factory.group_summary(params).all }

      it { should eq [{ "avg_activation_step_0" => 0.5, "avg_activation_step_1" => 0.0 }] }
    end
  end
end
