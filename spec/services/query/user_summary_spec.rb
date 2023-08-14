require "rails_helper"

RSpec.describe Query::UserSummary do
  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe "legacy accessors" do
    let(:profile) { fixtures.profile(1) }

    describe "#user_stats" do
      let(:lookback) { 7 }
      let(:options) { {} }

      subject do
        factory.user_summary(
          profile_only: true,
          profile_id: profile.id,
          adoption_lookback: lookback,
          segment_id: options[:segment_id],
          active: options[:active_users],
          timezone: "UTC",
          include: {
            active_users: true,
            active_users_yesterday: true,
            avg_score: true,
            avg_score_yesterday: true,
            avg_unique_events: true,
            avg_overall_adoption_rate: true,
            avg_adoption_rate: true
          }
        ).first&.symbolize_keys
      end

      let(:empty_stats) do
        {
          active_users: 0,
          active_users_yesterday: 0,
          avg_score: 0.0,
          avg_score_yesterday: 0.0,
          avg_unique_events: 0.0,
          avg_overall_adoption_rate: 0.0,
          avg_adoption_rate: 0.0
        }
      end

      context "when there are no users" do
        it "is an empty set of stats" do
          expect(subject).to eq empty_stats
        end
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("123") }
        let!(:user2) { fixtures.user("456") }
        let!(:user3) { fixtures.user("789") }
        let!(:user4) { fixtures.user("000") }

        context "when the users are inactive" do
          it "is an empty set of stats" do
            expect(subject).to eq empty_stats
          end
        end

        context "when the users are active" do
          before do
            user1
              .events_by_day(page_view: [-1, -3, -8], signed_up: 0)
              .events_all_time(page_view: 3, signed_up: 1, ran_report: 10)
              .calculations(profile, score: 1.0, score_yesterday: 0.0)

            user2
              .events_by_day(ran_report: -8)
              .events_all_time(ran_report: 1)
              .calculations(profile, score: 0.0, score_yesterday: 0.25)

            user3
              .events_by_day(page_view: 0)
              .events_all_time(page_view: 1)
              .calculations(profile, score: 0.5, score_yesterday: 0.0)

            user4
              .events_by_day(page_view: [0, -1, -30])
              .events_all_time(page_view: 3)
          end

          context "when the users are not part of the profile" do
            it "is an empty set of stats" do
              expect(subject).to eq empty_stats
            end
          end

          context "when users are part of the profile" do
            before do
              user1.profiles(profile)
              user2.profiles(profile)
              user3.profiles(profile)
              # user4 is not part of the profile
            end

            context "when there are no scored events" do
              it "is user stats" do
                expect(subject).to eq(
                  active_users: 2,
                  active_users_yesterday: 1,
                  avg_score: 0.75,
                  avg_score_yesterday: 0.25,
                  avg_unique_events: 0.0,
                  avg_overall_adoption_rate: 0.0,
                  avg_adoption_rate: 0.0
                )
              end
            end

            context "when there are scored events" do
              before do
                profile.weights(page_view: 1, signed_up: 10, ran_report: 100, setup_integration: 1000)
              end

              it "is user stats" do
                expect(subject).to eq(
                  active_users: 2,
                  active_users_yesterday: 1,
                  avg_score: 0.75,
                  avg_score_yesterday: 0.25,
                  avg_unique_events: 2.0,
                  avg_overall_adoption_rate: 0.5,
                  avg_adoption_rate: 0.375
                )
              end

              context "when only considering active users" do
                let(:options) { { active_users: true } }

                it "is active user stats" do
                  expect(subject).to eq(
                    active_users: 2,
                    active_users_yesterday: 0, # user2 is excluded
                    avg_score: 0.75,
                    avg_score_yesterday: 0.0,
                    avg_unique_events: 2.0,
                    avg_overall_adoption_rate: 0.5,
                    avg_adoption_rate: 0.375
                  )
                end
              end

              context "when only considering users from a segment" do
                let(:options) { { segment_id: 23 } }

                before do
                  user1.segment(profile, 23)
                  user3.segment(profile, 23)
                end

                it "is is stats for users in the segment" do
                  expect(subject).to eq(
                    active_users: 2,
                    active_users_yesterday: 0, # user2 is excluded
                    avg_score: 0.75,
                    avg_score_yesterday: 0.0,
                    avg_unique_events: 2.0,
                    avg_overall_adoption_rate: 0.5,
                    avg_adoption_rate: 0.375
                  )
                end
              end

              context "when a user is blacklisted" do
                before { user2.blacklist }

                it "is omitted from the stats" do
                  expect(subject).to eq(
                    active_users: 2,
                    active_users_yesterday: 0,
                    avg_score: 0.75,
                    avg_score_yesterday: 0.0,
                    avg_unique_events: 2.0,
                    avg_overall_adoption_rate: 0.5,
                    avg_adoption_rate: 0.375
                  )
                end
              end

              context "when a user is part of a blacklisted group" do
                before { fixtures.group("acme").users(user2).blacklist }

                it "is omitted from the stats" do
                  expect(subject).to eq(
                    active_users: 2,
                    active_users_yesterday: 0,
                    avg_score: 0.75,
                    avg_score_yesterday: 0.0,
                    avg_unique_events: 2.0,
                    avg_overall_adoption_rate: 0.5,
                    avg_adoption_rate: 0.375
                  )
                end
              end
            end
          end
        end
      end
    end

    describe "#count_users" do
      let(:options) { {} }

      subject do
        factory.user_summary(
          profile_only: true,
          profile_id: profile.id,
          segment_id: options[:segment_id],
          group_id: options[:group_id],
          active: options[:active_users],
          timezone: "UTC",
          include: {
            total_users: true
          }
        ).pluck_first("total_users")
      end

      context "when there are no users" do
        it "is zero" do
          expect(subject).to eq 0
        end
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("123", id = 1) }
        let!(:user2) { fixtures.user("456", id = 2) }
        let!(:user3) { fixtures.user("789", id = 3) }

        context "when the users are not in the scoring profile" do
          it "is zero" do
            expect(subject).to eq 0
          end
        end

        context "when the users are part of the scoring profile" do
          before do
            user1.profiles(profile)
            user2.profiles(profile)
            user3.profiles(profile)
          end

          context "when the users are inactive" do
            it "is the number of users" do
              expect(subject).to eq 3
            end

            context "when including active users only" do
              let(:options) { { active_users: true } }

              it "is zero" do
                expect(subject).to eq 0
              end
            end
          end

          context "when some users are active" do
            before do
              user1.calculations(profile.id, raw_score: 1200, score: 0.125, score_yesterday: 0.25, score_last_period: 0.125, score_change: -0.125)
              user2.calculations(profile.id, raw_score: 1000, score: 0.5, score_yesterday: 0.375, score_last_period: 0, score_change: 0.125)
            end

            it "is the number of users" do
              expect(subject).to eq 3
            end

            context "when a user is blacklisted" do
              before { user2.blacklist }

              it "is omitted from results" do
                expect(subject).to eq 2
              end
            end

            context "when a user is part of a blacklisted group" do
              before { fixtures.group("foobar").users(user2).blacklist }

              it "is omitted from results" do
                expect(subject).to eq 2
              end
            end

            context "when including active users only" do
              let(:options) { { active_users: true } }

              it "is the number of active users" do
                expect(subject).to eq 2
              end
            end

            context "when including users from a group" do
              let(:group) { fixtures.group("foobar").users(user3) }

              let(:options) { { group_id: group.id } }

              it "is the number of users in the group" do
                expect(subject).to eq 1
              end
            end

            context "when including users from a segment" do
              let(:segment_id) { 23 }

              before do
                user1.segment(profile, segment_id)
                user3.segment(profile, segment_id)
              end

              let(:options) { { segment_id: segment_id } }

              it "is the number of users in the segment" do
                expect(subject).to eq 2
              end
            end
          end
        end
      end
    end

    describe "#count_new_users" do
      let(:options) { {} }

      subject do
        factory.user_summary(
          profile_only: true,
          profile_id: profile.id,
          segment_id: options[:segment_id],
          group_id: options[:group_id],
          active: options[:active_users],
          timezone: "UTC",
          include: {
            new_users: true
          }
        ).pluck_first("new_users")
      end

      context "when there are no users" do
        it "is zero" do
          expect(subject).to eq 0
        end
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("123", id = 1) }
        let!(:user2) { fixtures.user("456", id = 2) }
        let!(:user3) { fixtures.user("789", id = 3) }

        context "when the users are not in the scoring profile" do
          it "is zero" do
            expect(subject).to eq 0
          end
        end

        context "when the users are part of the scoring profile" do
          before do
            user1.profiles(profile)
            user2.profiles(profile)
            user3.profiles(profile)
          end

          context "when the users are inactive" do
            it "is zero" do
              expect(subject).to eq 0
            end
          end

          context "when some users are active" do
            before do
              user1
                .events_by_day(page_view: [0, 0, 0], sign_up: [0, 0])
                .events_all_time(page_view: 3, sign_up: 2)

              user2
                .events_by_day(page_view: [0, -1, -2])
                .events_all_time(page_view: 3)

              user3
                .events_by_day(ran_report: 0)
                .events_all_time(ran_report: 1)
            end

            it "is the number of new users" do
              expect(subject).to eq 2
            end

            context "when a user is blacklisted" do
              before { user1.blacklist }

              it "is omitted from results" do
                expect(subject).to eq 1
              end
            end

            context "when a user is part of a blacklisted group" do
              before { fixtures.group("foobar").users(user1).blacklist }

              it "is omitted from results" do
                expect(subject).to eq 1
              end
            end

            context "when including users from a segment" do
              let(:segment_id) { 23 }

              before do
                user1.segment(profile, segment_id)
              end

              let(:options) { { segment_id: segment_id } }

              it "is the number of users in the segment" do
                expect(subject).to eq 1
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
      let(:params) { default_params }
      let(:profile) { fixtures.profile(score.id) }
      let(:score) { create :score }

      subject { factory.user_summary(params).first["frequency"] }

      it { should eq 1 }
    end

    describe "when two users have multiple tracked events" do
      let!(:another_user) do
        fixtures
          .user("2")
          .profiles(profile)
          .events_by_day(page_view: [-1, -2, -3])
      end
      let!(:user) do
        fixtures
          .user("1")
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
      let(:params) { default_params }
      let(:profile) { fixtures.profile(score.id) }
      let(:score) { create :score }

      subject { factory.user_summary(params).first["frequency"] }

      it { should eq 2 }
    end
  end

  describe "include -> avg_activation_steps" do
    describe "with 2 users and some completed activation steps" do
      let!(:activation) do
        create(:activation, score: score, scope: :user, steps: steps)
      end
      let!(:another_user) do
        fixtures
          .user("2")
          .profiles(profile)
          .events_all_time("visited site" => 1)
      end
      let!(:inactive_user) do
        fixtures
          .user("3")
          .traits(name: "Inactive User")
          .profiles(profile)
      end
      let!(:score) { create :score }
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

      subject { factory.user_summary(params).all }

      it { should eq [{ "avg_activation_step_0" => 0.5, "avg_activation_step_1" => 0.0 }] }
    end
  end
end
