require "rails_helper"

RSpec.describe Query::Users do
  let(:profile) { fixtures.profile(1) }

  describe "activations" do
    let!(:user1) { fixtures.user("123", 1) }
    let!(:user2) { fixtures.user("456", 2) }
    let!(:user3) { fixtures.user("789", 3) }

    let(:product) { create(:product) }
    let!(:score) { create(:score, product: product, id: profile.id) }

    subject do
      factory.users(
        profile_id: profile.id,
        activation_factory: ActivationFactory.new(product),
        respect_blacklist: false,
        include: {
          id: true,
          activation_steps: true,
          activation_rate: true
        }
      ).map(&:symbolize_keys)
    end

    let(:no_activation_results) do
      [
        {
          id: 1,
          activation_rate: 0.0
        },
        {
          id: 2,
          activation_rate: 0.0
        },
        {
          id: 3,
          activation_rate: 0.0
        }
      ]
    end

    context "when there are no activations" do
      it "is a list of users that are not activated" do
        expect(subject).to eq no_activation_results
      end
    end

    context "when there are activations" do
      let(:scope) { "user" }

      let(:steps) do
        [
          { type: "event", event: "visited_site" },
          { type: "event", event: "ran_report" }
        ]
      end

      let!(:activation) { create(:activation, score: score, scope: scope, steps: steps) }

      context "when no users have done any steps" do
        it "is a list of users that are not activated" do
          expect(subject).to eq [
            {
              id: 1,
              activation_step_0: 0,
              activation_step_1: 0,
              activation_rate: 0.0
            },
            {
              id: 2,
              activation_step_0: 0,
              activation_step_1: 0,
              activation_rate: 0.0
            },
            {
              id: 3,
              activation_step_0: 0,
              activation_step_1: 0,
              activation_rate: 0.0
            }
          ]
        end
      end

      context "when users have completed steps" do
        before do
          user1.events_all_time(visited_site: 1)
          user2.events_all_time(visited_site: 1, ran_report: 1)
        end

        it "is a list of users that are not activated" do
          expect(subject).to eq [
            {
              id: 1,
              activation_step_0: 1,
              activation_step_1: 0,
              activation_rate: 0.5
            },
            {
              id: 2,
              activation_step_0: 1,
              activation_step_1: 1,
              activation_rate: 1.0
            },
            {
              id: 3,
              activation_step_0: 0,
              activation_step_1: 0,
              activation_rate: 0.0
            }
          ]
        end
      end

      context "when the activation is account-scoped" do
        let(:scope) { "account" }

        it "is ignored" do
          expect(subject).to eq no_activation_results
        end
      end
    end
  end

  describe "group_name" do
    let!(:user1) { fixtures.user("123", 1).traits(name: "John", account_name: "foo") }
    let!(:user2) { fixtures.user("456", 2).traits(name: "abc@xyz.com") }
    let!(:user3) { fixtures.user("789", 3).traits(account_name: "bar") }

    let(:product) { create(:product) }
    let!(:score) { create(:score, product: product, id: profile.id) }

    subject do
      factory.users(
        name_trait: "account_name",
        name_trait_scope: scope,
        respect_blacklist: false,
        include: {
          id: true,
          group_name: true,
          display_name: true,
          display_name_with_group: true
        }
      ).map(&:symbolize_keys)
    end

    context "when the group name is user-scoped" do
      let(:scope) { "user" }

      it "loads the group name from user traits" do
        expect(subject).to eq [
          {
            id: 1,
            group_name: "foo",
            display_name: "John",
            display_name_with_group: "John (foo)"
          },
          {
            id: 2,
            group_name: nil,
            display_name: "abc@xyz.com",
            display_name_with_group: "abc@xyz.com"
          },
          {
            id: 3,
            group_name: "bar",
            display_name: "789",
            display_name_with_group: "789 (bar)"
          },
        ]
      end
    end

    context "when the group name is group-scoped" do
      let(:scope) { "group" }

      before do
        fixtures.group("abc").users(user1).traits(account_name: "Foo Inc")
        # user2 isn't part of a group
        fixtures.group("xyz").users(user3)
      end

      it "loads the group name from group traits" do
        expect(subject).to eq [
          {
            id: 1,
            group_name: "Foo Inc",
            display_name: "John",
            display_name_with_group: "John (Foo Inc)"
          },
          {
            id: 2,
            group_name: nil,
            display_name: "abc@xyz.com",
            display_name_with_group: "abc@xyz.com"
          },
          {
            id: 3,
            group_name: nil,
            display_name: "789",
            display_name_with_group: "789"
          },
        ]
      end
    end
  end

  describe "frequency" do
    describe "with a single event in the score lookback period and 2 in the previous one" do
      let(:default_params) do
        {
          lookback: score.lookback,
          profile_id: profile.id,
          user_id: user.id,
          include: {
            frequency: true
          }
        }
      end
      let(:params) { default_params }
      let(:profile) { fixtures.profile(score.id) }
      let(:score) { create :score }
      let(:user) { fixtures.user(1) }

      before do
        fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
        user.events_by_day(visited_site: [-1, -7, -8, -14])
      end

      subject { factory.users(params).first }

      it "returns the active_days for this period" do
        is_expected.to match(a_hash_including("frequency" => "1/7"))
      end

      describe "without a lookback parameter" do
        let(:params) { default_params.merge(lookback: nil) }

        it "raises an error" do
          expect { subject }.to raise_error("a lookback is required")
        end
      end
    end
  end

  describe "profile_list" do
    let(:default_params) do
      { user_id: user.id, include: { profile_list: true } }
    end
    let(:params) { default_params }
    let(:profile) { fixtures.profile(1) }
    let(:user) { fixtures.user(1) }

    subject { factory.users(params).first }

    describe "when a user matches 1 profile" do
      before do
        fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      end

      it "returns one profile ID" do
        is_expected.to eq({ "profile_ids" => "1" })
      end
    end

    describe "when a user matches 2 profiles" do
      let(:profile_2) { fixtures.profile(2) }

      before do
        fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
        fixtures.insert(:profile_users, { profile_id: profile_2.id, user_id: user.id })
      end

      it "returns both profile IDs" do
        is_expected.to eq({ "profile_ids" => "1,2" })
      end

      describe "and the query has a profile_id filter" do
        let(:params) { default_params.merge(profile_id: profile_2.id) }

        it "returns both profile IDs" do
          is_expected.to eq({ "profile_ids" => "1,2" })
        end
      end
    end

    describe "with a user with no matching profiles" do
      it "returns nil" do
        is_expected.to eq({ "profile_ids" => nil })
      end
    end
  end

  describe "score_changed" do
    let(:default_params) do
      {
        profile_id: profile.id,
        score_changed: true,
        include: {
          id: true,
          score_change: true
        }
      }
    end
    let(:params) { default_params }
    let(:profile) { fixtures.profile(1) }
    let(:user) { fixtures.user(1) }
    let(:user_2) { fixtures.user(2) }

    subject { factory.users(params).all }

    before do
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user.id })
      fixtures.insert(:profile_users, { profile_id: profile.id, user_id: user_2.id })
      user.calculations(profile, {
        score: 1.0,
        score_change: -0.5
      })
    end

    it "only returns users with a score change" do
      is_expected.to eq [{ "id" => user.id, "score_change" => -0.5 }]
    end
  end

  describe "group_tracking_id" do
    let!(:user) do
      fixtures
        .user(1)
        .group(group)
        .profiles(profile)
    end
    let(:group) { fixtures.group("test") }
    let(:params) do
      {
        profile_id: profile.id,
        include: {
          group_tracking_id: true
        }
      }
    end
    let(:profile) { fixtures.profile(1) }

    subject { factory.users(params).first }

    it "returns the group tracking ID" do
      should match(a_hash_including("group_tracking_id" => "test"))
    end
  end

  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe "legacy accessors" do
    let(:page_view) { fixtures.event(:page_view) }
    let(:signed_up) { fixtures.event(:signed_up) }
    let(:ran_report) { fixtures.event(:ran_report) }

    describe "#user_group" do
      subject do
        factory.users(
          user_id: user.id,
          respect_blacklist: false,
          profile_only: false,
          include: {
            group_id: true
          }
        ).pluck_first("group_id")
      end

      context "when the user does not exist" do
        let(:user) { double(:user, id: 1) }

        it "is nil" do
          expect(subject).to be_nil
        end
      end

      context "when the user exists" do
        let(:user) { fixtures.user("foo@bar.com") }

        context "when the user does not belong to a group" do
          it "is nil" do
            expect(subject).to be_nil
          end
        end

        context "when the user belongs to a group" do
          let!(:group) { fixtures.group("1234").users(user) }

          it "is the group ID" do
            expect(subject).to eq group.id
          end
        end
      end
    end

    describe "#user_first_seen" do
      subject do
        factory.users(
          user_id: user.id,
          respect_blacklist: false,
          profile_only: false,
          include: {
            first_seen: true
          }
        ).pluck_first("first_seen")
      end

      context "when the user does not exist" do
        let(:user) { double(:user, id: 1) }

        it "is nil" do
          expect(subject).to be_nil
        end
      end

      context "when the user exists" do
        let(:user) { fixtures.user("foo@bar.com") }

        context "when the user does not have the created_at trait" do
          it "is nil" do
            expect(subject).to be_nil
          end
        end

        context "when the user has the created_at trait" do
          before { user.traits(created_at: created_at) }

          context "when the created_at trait is not a timestamp" do
            let(:created_at) { "foo" }

            it "is nil" do
              expect(subject).to be_nil
            end
          end

          context "when the created_at trait is a timestamp" do
            let(:created_at) { "2018-12-29T00:12:58Z" }

            it "is a unix timestamp in milliseconds" do
              expect(subject).to eq 1546042378000
            end

            context "when the timestamp is missing the T separator" do
              let(:created_at) { "2018-12-29 00:12:58Z" }

              it "is a unix timestamp in milliseconds" do
                expect(subject).to eq 1546042378000
              end
            end

            context "when the timestamp is missing a timezone" do
              let(:created_at) { "2018-12-29 00:12:58" }

              it "is nil" do
                expect(subject).to be_nil
              end
            end

            context "when the timestamp has an explicit UTC offset" do
              let(:created_at) { "2018-12-29T00:12:58+00:00" }

              it "is a unix timestamp in milliseconds" do
                expect(subject).to eq 1546042378000
              end
            end

            context "when the timestamp has an explicit AEST offset" do
              let(:created_at) { "2018-12-29T00:12:58+10:00" }

              it "is a unix timestamp in milliseconds" do
                expect(subject).to eq 1546006378000
              end
            end

            context "when the timestamp has a millisecond component" do
              let(:created_at) { "2018-12-29T00:12:58.123Z" }

              it "is ignored" do
                expect(subject).to eq 1546042378000
              end
            end

            context "when the timestamp has a microsecond component" do
              let(:created_at) { "2018-12-29T00:12:58.123456Z" }

              it "is ignored" do
                expect(subject).to eq 1546042378000
              end
            end

            context "when the timestamp has a nanosecond component" do
              let(:created_at) { "2018-12-29T00:12:58.123456789Z" }

              it "is ignored" do
                expect(subject).to eq 1546042378000
              end
            end
          end
        end
      end
    end

    describe "#user_last_seen" do
      subject do
        factory.users(
          profile_only: false,
          user_id: user.id,
          respect_blacklist: false,
          profile_id: profile.id,
          include: {
            last_seen: true
          }
        ).pluck_first("last_seen")
      end

      context "when the user does not exist" do
        let(:user) { double(:user, id: 1) }

        it "is nil" do
          expect(subject).to be_nil
        end
      end

      context "when the user exists" do
        let(:user) { fixtures.user("foo@bar.com") }

        context "when the user has not done any events" do
          it "is nil" do
            expect(subject).to be_nil
          end
        end

        context "when the user did an event yesterday" do
          before { user.events_by_day(page_view: -1).profiles(profile).calculations(profile, score: 0.5, last_seen: -1) }

          it "yesterday's date" do
            expect(subject).to eq((Time.now.utc - 1.day).to_date)
          end
        end
      end
    end

    describe "#active_user" do
      subject do
        factory.users(
          user_id: user.id,
          respect_blacklist: false,
          profile_id: profile.id,
          profile_only: false,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            email: true
          }
        ).first&.symbolize_keys
      end

      context "when the user does not exist" do
        let(:user) { double(:user, id: 1) }

        it "is nil" do
          expect(subject).to be_nil
        end
      end

      context "when the user exists" do
        let(:user) { fixtures.user("12345") }

        context "when the user has no score" do
          it "is user details" do
            expect(subject).to eq(
              id: user.id,
              tracking_id: "12345",
              score: nil,
              score_yesterday: nil,
              score_last_period: nil,
              score_change: nil,
              email: nil
            )
          end
        end

        context "when the user has a score" do
          before do
            user.calculations(profile, {
              raw_score: 1400,
              score: 1.0,
              score_yesterday: 0.5,
              score_last_period: 0.25,
              score_change: 0.5
            })
          end

          it "is user details" do
            expect(subject).to eq(
              id: user.id,
              tracking_id: "12345",
              score: 1.0,
              score_yesterday: 0.5,
              score_last_period: 0.25,
              score_change: 0.5,
              email: nil
            )
          end

          context "when the user has an email trait" do
            before { user.traits(email: "foo@bar.com") }

            it "is user details" do
              expect(subject).to eq(
                id: user.id,
                tracking_id: "12345",
                score: 1.0,
                score_yesterday: 0.5,
                score_last_period: 0.25,
                score_change: 0.5,
                email: "foo@bar.com"
              )
            end
          end
        end
      end
    end

    describe "#top_active_users" do
      let(:limit) { 10 }

      subject do
        factory.users(
          profile_only: true,
          profile_id: profile.id,
          active: true,
          timezone: "UTC",
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            name: true,
            email: true,
            display_name: true
          },
          order_by: "score",
          desc: true,
          limit: limit
        ).map(&:symbolize_keys)
      end

      context "when there are no users" do
        it_behaves_like :no_results
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("1234", id = 1).profiles(profile).traits(email: "foo@bar.com") }
        let!(:user2) { fixtures.user("5678", id = 2).profiles(profile).traits(name: "John") }

        context "when the users are inactive" do
          it_behaves_like :no_results
        end

        context "when the users are active" do
          before do
            user1.calculations(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
            user2.calculations(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
          end

          it "is a list of active users" do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: "1234",
                email: "foo@bar.com",
                name: nil,
                display_name: "foo@bar.com",
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              },
              {
                id: 2,
                tracking_id: "5678",
                email: nil,
                name: "John",
                display_name: "John",
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end

          context "when limiting results" do
            let(:limit) { 1 }

            it "is the expected number of results" do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: "1234",
                  email: "foo@bar.com",
                  name: nil,
                  display_name: "foo@bar.com",
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
                }
              ]
            end
          end

          context "when a user is blacklisted" do
            before { user1.blacklist }

            it "is omitted from results" do
              expect(subject).to eq [
                {
                  id: 2,
                  tracking_id: "5678",
                  email: nil,
                  name: "John",
                  display_name: "John",
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end
          end

          context "when a user is part of a blacklisted group" do
            let!(:group) { fixtures.group("23").users(user1).blacklist }

            it "is omitted from results" do
              expect(subject).to eq [
                {
                  id: 2,
                  tracking_id: "5678",
                  email: nil,
                  name: "John",
                  display_name: "John",
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end
          end
        end
      end
    end

    describe "#top_active_users_by_event" do
      let(:lookback) { 7 }
      let(:limit) { 10 }

      let(:event_id) { page_view.id }

      subject do
        factory.users(
          profile_only: true,
          profile_id: profile.id,
          event_id: event_id,
          event_lookback: lookback,
          timezone: "UTC",
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            name: true,
            email: true,
            display_name: true,
            event_count: true
          },
          order_by: "event_count",
          desc: true,
          limit: limit
        ).map(&:symbolize_keys)
      end

      context "when there are no users" do
        it_behaves_like :no_results
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("1234", id = 1).profiles(profile).traits(email: "foo@bar.com") }
        let!(:user2) { fixtures.user("5678", id = 2).profiles(profile).traits(name: "John") }

        context "when the users are inactive" do
          it_behaves_like :no_results
        end

        context "when the users are active" do
          before do
            user1
              .events_by_day(page_view: [0, -1, -3, -8], signed_up: -3)
              .calculations(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)

            user2
              .events_by_day(page_view: -1)
              .calculations(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
          end

          context "when counting page views" do
            let(:event_id) { page_view.id }

            it "is a list of active users with count > 0" do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: "1234",
                  email: "foo@bar.com",
                  name: nil,
                  display_name: "foo@bar.com",
                  event_count: 2,
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
                },
                {
                  id: 2,
                  tracking_id: "5678",
                  email: nil,
                  name: "John",
                  display_name: "John",
                  event_count: 1,
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end

            context "when lookback is today only" do
              let(:lookback) { 0 }

              it "is a list of active users who did the event today" do
                expect(subject).to eq [
                  {
                    id: 1,
                    tracking_id: "1234",
                    email: "foo@bar.com",
                    name: nil,
                    display_name: "foo@bar.com",
                    event_count: 1,
                    score: 0.5,
                    score_yesterday: 0.25,
                    score_last_period: 0.125,
                    score_change: 0.25
                  }
                ]
              end
            end

            context "when limiting results" do
              let(:limit) { 1 }

              it "is the expected number of results" do
                expect(subject).to eq [
                  {
                    id: 1,
                    tracking_id: "1234",
                    email: "foo@bar.com",
                    name: nil,
                    display_name: "foo@bar.com",
                    event_count: 2,
                    score: 0.5,
                    score_yesterday: 0.25,
                    score_last_period: 0.125,
                    score_change: 0.25
                  }
                ]
              end
            end

            context "when a user is blacklisted" do
              before { user1.blacklist }

              it "is omitted from results" do
                expect(subject).to eq [
                  {
                    id: 2,
                    tracking_id: "5678",
                    email: nil,
                    name: "John",
                    display_name: "John",
                    event_count: 1,
                    score: 0.25,
                    score_yesterday: 0.375,
                    score_last_period: 0,
                    score_change: -0.125
                  }
                ]
              end
            end

            context "when a user is part of a blacklisted group" do
              let!(:group) { fixtures.group("23").users(user1).blacklist }

              it "is omitted from results" do
                expect(subject).to eq [
                  {
                    id: 2,
                    tracking_id: "5678",
                    email: nil,
                    name: "John",
                    display_name: "John",
                    event_count: 1,
                    score: 0.25,
                    score_yesterday: 0.375,
                    score_last_period: 0,
                    score_change: -0.125
                  }
                ]
              end
            end

            context "when a user is not part of the profile" do
              let!(:user3) do
                fixtures
                  .user("foo")
                  .events_by_day(page_view: -1)
                  .calculations(profile.id, raw_score: 900, score: 0.125, score_yesterday: 0.0, score_last_period: 0.0, score_change: 0.125)
              end

              it "is omitted from results" do
                expect(subject).to eq [
                  {
                    id: 1,
                    tracking_id: "1234",
                    email: "foo@bar.com",
                    name: nil,
                    display_name: "foo@bar.com",
                    event_count: 2,
                    score: 0.5,
                    score_yesterday: 0.25,
                    score_last_period: 0.125,
                    score_change: 0.25
                  },
                  {
                    id: 2,
                    tracking_id: "5678",
                    email: nil,
                    name: "John",
                    display_name: "John",
                    event_count: 1,
                    score: 0.25,
                    score_yesterday: 0.375,
                    score_last_period: 0,
                    score_change: -0.125
                  }
                ]
              end
            end
          end

          context "when counting sign ups" do
            let(:event_id) { signed_up.id }

            it "is a list of active users with count > 0" do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: "1234",
                  email: "foo@bar.com",
                  name: nil,
                  display_name: "foo@bar.com",
                  event_count: 1,
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
                }
              ]
            end
          end
        end
      end
    end

    describe "#all_users" do
      subject do
        factory.users(
          profile_only: true,
          profile_id: profile.id,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            email: true,
            group_id: true,
            segments: true
          }
        ).map(&:symbolize_keys)
      end

      context "when there are no users" do
        it_behaves_like :no_results
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("1234", id = 1).profiles(profile).traits(email: "foo@acme.com") }
        let!(:user2) { fixtures.user("5678", id = 2).profiles(profile).traits(email: "bar@acme.com") }
        let!(:user3) { fixtures.user("9999", id = 3).profiles(profile) }

        context "when the users are active" do
          before do
            profile.weights(page_view: 1, signed_up: 2)

            user1
              .calculations(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)

            user2
              .calculations(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)

            user2.segment(profile, 1).segment(profile, 2)

            fixtures.group("acme", id = 45).users(user2)
          end

          it "is a list of users" do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: "1234",
                segments: nil,
                group_id: nil,
                email: "foo@acme.com",
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              },
              {
                id: 2,
                tracking_id: "5678",
                segments: "1,2",
                group_id: 45,
                email: "bar@acme.com",
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0.0,
                score_change: -0.125
              },
              {
                id: 3,
                tracking_id: "9999",
                segments: nil,
                group_id: nil,
                email: nil,
                score: nil,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: nil
              }
            ]
          end
        end
      end
    end

    describe "#segments_by_user" do
      subject do
        factory.users(
          profile_only: false,
          user_id: user.id,
          profile_id: profile.id,
          include: {
            segments: true
          }
        ).pluck_first("segments").to_s.split(",").map(&:to_i)
      end

      context "when the user does not exist" do
        let(:user) { double(:user, id: 1) }

        it_behaves_like :no_results
      end

      context "when the user exists" do
        let!(:user) { fixtures.user("1234").profiles(profile) }

        context "when the user is not part of any segments" do
          it_behaves_like :no_results
        end

        context "when the user is part of one segment" do
          before { user.segment(profile, 1) }

          it "is an array of segment IDs" do
            expect(subject).to eq [1]
          end
        end

        context "when the user is part of multiple segments" do
          let(:some_other_profile) { fixtures.profile(profile.id + 1) }

          before do
            user
              .segment(profile, 1)
              .segment(profile, 2)
              .segment(profile, 3)
              .segment(some_other_profile, 4)
          end

          it "is an array of segment IDs" do
            expect(subject).to eq [1, 2, 3]
          end
        end
      end
    end

    describe "#preview_user_segment" do
      let(:limit) { 10 }

      let(:subquery) { "SELECT ? UNION ALL SELECT ?" }
      let(:subquery_args) { [1, 2] }

      subject do
        factory.users(
          profile_only: false,
          profile_id: profile.id,
          semijoin: subquery,
          semijoin_args: subquery_args,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            name: true,
            email: true,
            display_name: true
          },
          order_by: "score",
          desc: true,
          limit: limit
        ).map(&:symbolize_keys)
      end

      context "when there are no users" do
        it_behaves_like :no_results
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("1234", id = 1).traits(email: "foo@bar.com") }
        let!(:user2) { fixtures.user("5678", id = 2).traits(name: "John") }

        context "when the users are inactive" do
          it "is a list of users" do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: "1234",
                email: "foo@bar.com",
                name: nil,
                display_name: "foo@bar.com",
                score: nil,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: nil
              },
              {
                id: 2,
                tracking_id: "5678",
                email: nil,
                name: "John",
                display_name: "John",
                score: nil,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: nil
              }
            ]
          end
        end

        context "when the users are active" do
          before do
            user1.calculations(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
            user2.calculations(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
          end

          it "is a list of users" do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: "1234",
                email: "foo@bar.com",
                name: nil,
                display_name: "foo@bar.com",
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              },
              {
                id: 2,
                tracking_id: "5678",
                email: nil,
                name: "John",
                display_name: "John",
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end

          context "when limiting results" do
            let(:limit) { 1 }

            it "is the expected number of results" do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: "1234",
                  email: "foo@bar.com",
                  name: nil,
                  display_name: "foo@bar.com",
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
                }
              ]
            end
          end

          context "when a subquery is used to filter users" do
            let(:subquery) { "SELECT 2" }
            let(:subquery_args) { [] }

            it "is a subset of users" do
              expect(subject).to eq [
                {
                  id: 2,
                  tracking_id: "5678",
                  email: nil,
                  name: "John",
                  display_name: "John",
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end

            context "when the subquery filters out all users" do
              let(:subquery) { "SELECT 1000" }
              let(:subquery_args) { [] }

              it_behaves_like :no_results
            end
          end

          context "when a user is blacklisted" do
            before { user1.blacklist }

            it "is omitted from results" do
              expect(subject).to eq [
                {
                  id: 2,
                  tracking_id: "5678",
                  email: nil,
                  name: "John",
                  display_name: "John",
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end
          end

          context "when a user is part of a blacklisted group" do
            let!(:group) { fixtures.group("23").users(user1).blacklist }

            it "is omitted from results" do
              expect(subject).to eq [
                {
                  id: 2,
                  tracking_id: "5678",
                  email: nil,
                  name: "John",
                  display_name: "John",
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end
          end
        end
      end
    end

    describe "#search_globally_for" do
      let(:query) { "" }
      let(:limit) { 10 }

      subject do
        factory.users(
          profile_only: true,
          profile_id: profile.id,
          matches: query,
          respect_blacklist: false,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            email: true
          },
          order_by: "score",
          desc: true,
          limit: limit
        ).map(&:symbolize_keys)
      end

      context "when there are no users" do
        it_behaves_like :no_results
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("1234", id = 1).profiles(profile).traits(email: "foo@bar.com") }
        let!(:user2) { fixtures.user("5678", id = 2).profiles(profile) }

        context "when the users are inactive" do
          it "is a list of users" do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: "1234",
                email: "foo@bar.com",
                score: nil,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: nil
              },
              {
                id: 2,
                tracking_id: "5678",
                email: nil,
                score: nil,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: nil
              }
            ]
          end
        end

        context "when the users are active" do
          before do
            user1.calculations(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
            user2.calculations(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
          end

          it "is a list of users" do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: "1234",
                email: "foo@bar.com",
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              },
              {
                id: 2,
                tracking_id: "5678",
                email: nil,
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end

          context "when searching by tracking ID" do
            let(:query) { "7" }

            it "is a list of users that match" do
              expect(subject).to eq [
                {
                  id: 2,
                  tracking_id: "5678",
                  email: nil,
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end
          end

          context "when searching by email" do
            let(:query) { "bar" }

            it "is a list of users that match" do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: "1234",
                  email: "foo@bar.com",
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
                }
              ]
            end
          end

          context "when no users match the query" do
            let(:query) { "nobody" }

            it_behaves_like :no_results
          end

          context "when limiting results" do
            let(:limit) { 1 }

            it "is the expected number of results" do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: "1234",
                  email: "foo@bar.com",
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
                }
              ]
            end
          end

          context "when a user is blacklisted" do
            before { user1.blacklist }

            it "is included in the results" do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: "1234",
                  email: "foo@bar.com",
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
                },
                {
                  id: 2,
                  tracking_id: "5678",
                  email: nil,
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end
          end

          context "when a user is part of a blacklisted group" do
            let!(:group) { fixtures.group("23").users(user1).blacklist }

            it "is included in the results" do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: "1234",
                  email: "foo@bar.com",
                  score: 0.5,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: 0.25
                },
                {
                  id: 2,
                  tracking_id: "5678",
                  email: nil,
                  score: 0.25,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: -0.125
                }
              ]
            end
          end
        end
      end
    end

    describe "#users" do
      let(:options) { {} }

      subject do
        factory.users(
          profile_id: profile.id,
          profile_only: true,
          segment_id: options[:segment_id],
          group_id: options[:group_id],
          respect_group_blacklist: options[:group_id].nil?,
          user_id: options[:user_id],
          respect_blacklist: options[:user_id].nil?,
          active: options[:active_users] || false,
          timezone: "UTC",
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true,
            first_seen: true,
            last_seen: true,
            name: true,
            email: true,
            display_name: true
          },
          order_by: options[:by] || "score",
          desc: options[:order].nil? || options[:order].casecmp("desc").zero?,
          limit: options[:limit] || 50,
          offset: options[:offset] || 0
        ).all.map(&:symbolize_keys)
      end

      context "when there are no users" do
        it_behaves_like :no_results
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("123", id = 1) }
        let!(:user2) { fixtures.user("456", id = 2) }
        let!(:user3) { fixtures.user("789", id = 3) }

        context "when the users are not in the scoring profile" do
          it_behaves_like :no_results
        end

        context "when the users are part of the scoring profile" do
          before do
            user1.profiles(profile)
            user2.profiles(profile)
            user3.profiles(profile)
          end

          context "when the users are inactive" do
            it "is a list of users" do
              expect(subject).to eq [
                {
                  id: 1,
                  tracking_id: "123",
                  email: nil,
                  name: nil,
                  display_name: "123",
                  score: nil,
                  score_yesterday: nil,
                  score_last_period: nil,
                  score_change: nil,
                  first_seen: nil,
                  last_seen: nil
                },
                {
                  id: 2,
                  tracking_id: "456",
                  email: nil,
                  name: nil,
                  display_name: "456",
                  score: nil,
                  score_yesterday: nil,
                  score_last_period: nil,
                  score_change: nil,
                  first_seen: nil,
                  last_seen: nil
                },
                {
                  id: 3,
                  tracking_id: "789",
                  email: nil,
                  name: nil,
                  display_name: "789",
                  score: nil,
                  score_yesterday: nil,
                  score_last_period: nil,
                  score_change: nil,
                  first_seen: nil,
                  last_seen: nil
                }
              ]
            end

            context "when including active users only" do
              let(:options) { { active_users: true } }

              it_behaves_like :no_results
            end
          end

          context "when the users are active" do
            before do
              user1
                .traits(created_at: "2018-12-29T00:12:58Z", email: "foo@acme.com")
                .events_by_day(page_view: -3, logged_out: -1)
                .calculations(profile.id,
                  last_seen: -3,
                  raw_score: 1200,
                  score: 0.125,
                  score_yesterday: 0.25,
                  score_last_period: 0.125,
                  score_change: -0.125,)

              user2
                .traits(email: "bar@acme.com", name: "Bar")
                .events_by_day(page_view: -1, logged_out: 0)
                .calculations(profile.id,
                  last_seen: -1,
                  raw_score: 1000,
                  score: 0.5,
                  score_yesterday: 0.375,
                  score_last_period: 0,
                  score_change: 0.125)

              fixtures.profile(profile).weights(page_view: 10)
            end

            let(:user1_row) do
              {
                id: 1,
                tracking_id: "123",
                email: "foo@acme.com",
                name: nil,
                display_name: "foo@acme.com",
                score: 0.125,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: -0.125,
                first_seen: 1546042378000,
                last_seen: Time.now.utc.to_date - 3.days
              }
            end

            let(:user2_row) do
              {
                id: 2,
                tracking_id: "456",
                email: "bar@acme.com",
                name: "Bar",
                display_name: "Bar",
                score: 0.5,
                score_yesterday: 0.375,
                score_last_period: 0.0,
                score_change: 0.125,
                first_seen: nil,
                last_seen: Time.now.utc.to_date - 1.day
              }
            end

            let(:user3_row) do
              {
                id: 3,
                tracking_id: "789",
                email: nil,
                name: nil,
                display_name: "789",
                score: nil,
                score_yesterday: nil,
                score_last_period: nil,
                score_change: nil,
                first_seen: nil,
                last_seen: nil
              }
            end

            it "is a list of users" do
              expect(subject).to eq [user2_row, user1_row, user3_row]
            end

            context "when asking for a subset of users" do
              context "when asking for one user" do
                let(:options) { { user_id: 1 } }

                it "is a subset of results" do
                  expect(subject).to eq [user1_row]
                end
              end

              context "when asking for multiple users" do
                let(:options) { { user_id: [1, 2] } }

                it "is a subset of results" do
                  expect(subject).to eq [user2_row, user1_row]
                end

                context "when a user is blacklisted" do
                  before { user1.blacklist }

                  it "they are included in results" do
                    expect(subject).to eq [user2_row, user1_row]
                  end
                end

                context "when a user is part of a blacklisted group" do
                  before { fixtures.group("acme").users(user1).blacklist }

                  it "they are included in results" do
                    expect(subject).to eq [user2_row, user1_row]
                  end
                end
              end
            end

            context "when limiting results" do
              let(:limit) { 2 }

              let(:options) { { limit: limit, offset: offset } }

              context "when starting at zero" do
                let(:offset) { 0 }

                it "is a subset of results" do
                  expect(subject).to eq [user2_row, user1_row]
                end
              end

              context "when starting at one" do
                let(:offset) { 1 }

                it "is a subset of results" do
                  expect(subject).to eq [user1_row, user3_row]
                end
              end
            end

            context "when a user is blacklisted" do
              before { user2.blacklist }

              it "is omitted from results" do
                expect(subject).to eq [user1_row, user3_row]
              end
            end

            context "when a user is part of a blacklisted group" do
              before { fixtures.group("foobar").users(user2).blacklist }

              it "is omitted from results" do
                expect(subject).to eq [user1_row, user3_row]
              end
            end

            context "when including active users only" do
              let(:options) { { active_users: true } }

              it "is a list of active users" do
                expect(subject).to eq [user2_row, user1_row]
              end
            end

            context "when including users from a group" do
              let(:group) { fixtures.group("foobar").users(user1, user3) }

              let(:options) { { group_id: group.id } }

              it "is a list of users in the group" do
                expect(subject).to eq [user1_row, user3_row]
              end
            end

            context "when including users from a segment" do
              let(:segment_id) { 23 }

              before do
                user1.segment(profile, segment_id)
                user3.segment(profile, segment_id)
              end

              let(:options) { { segment_id: segment_id } }

              it "is a list of users in the segment" do
                expect(subject).to eq [user1_row, user3_row]
              end
            end

            context "when sorting by a different column" do
              let(:options) { { by: by, order: order } }

              context "when sorting by ID" do
                let(:by) { "id" }

                context "when sorting in asscending order" do
                  let(:order) { "ASC" }

                  it "is a list of users in the correct sorted order" do
                    expect(subject).to eq [user1_row, user2_row, user3_row]
                  end
                end

                context "when sorting in descending order" do
                  let(:order) { "DESC" }

                  it "is a list of users in the correct sorted order" do
                    expect(subject).to eq [user3_row, user2_row, user1_row]
                  end
                end
              end

              context "when sorting by email" do
                let(:by) { "email" }

                context "when sorting in ascending order" do
                  let(:order) { "ASC" }

                  it "is a list of users in the correct sorted order" do
                    # note: nulls come first in this case
                    expect(subject).to eq [user3_row, user2_row, user1_row]
                  end
                end

                context "when sorting in descending order" do
                  let(:order) { "DESC" }

                  it "is a list of users in the correct sorted order" do
                    expect(subject).to eq [user1_row, user2_row, user3_row]
                  end
                end
              end
            end
          end
        end
      end
    end

    describe "#user_search" do
      let(:query) { "" }
      let(:limit) { 10 }

      subject do
        factory.users(
          profile_only: false,
          profile_id: profile.id,
          matches: query,
          respect_blacklist: false,
          include: {
            id: true,
            tracking_id: true,
            score: true,
            score_change: true,
            name: true,
            email: true
          },
          order_by: "score",
          desc: true,
          limit: limit
        ).map(&:symbolize_keys)
      end

      context "when there are no users" do
        it_behaves_like :no_results
      end

      context "when there are users" do
        let!(:user1) { fixtures.user("123", id = 1).traits(email: "foo@acme.com", name: "Foo") }
        let!(:user2) { fixtures.user("456", id = 2).traits(email: "bar@acme.com") }
        let!(:user3) { fixtures.user("789", id = 3).traits(name: "Qux") }

        context "when the users are not part of the scoring profile" do
          it "is a list of users" do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: "123",
                email: "foo@acme.com",
                name: "Foo",
                score: nil,
                score_change: nil
              },
              {
                id: 2,
                tracking_id: "456",
                email: "bar@acme.com",
                name: nil,
                score: nil,
                score_change: nil
              },
              {
                id: 3,
                tracking_id: "789",
                email: nil,
                name: "Qux",
                score: nil,
                score_change: nil
              }
            ]
          end
        end

        context "when the users are part of a scoring profile and active" do
          before do
            user1.profiles(profile).calculations(profile, score: 0.25, score_change: 0.25)
            user2.profiles(profile).calculations(profile, score: 0.5, score_change: 0.125)
          end

          let(:user1_row) do
            {
              id: 1,
              tracking_id: "123",
              email: "foo@acme.com",
              name: "Foo",
              score: 0.25,
              score_change: 0.25
            }
          end

          let(:user2_row) do
            {
              id: 2,
              tracking_id: "456",
              email: "bar@acme.com",
              name: nil,
              score: 0.5,
              score_change: 0.125
            }
          end

          let(:user3_row) do
            {
              id: 3,
              tracking_id: "789",
              email: nil,
              name: "Qux",
              score: nil,
              score_change: nil
            }
          end

          it "is a list of users, sorted by score" do
            expect(subject).to eq [user2_row, user1_row, user3_row]
          end

          context "when a user is blacklisted" do
            before { user1.blacklist }

            it "is included in results" do
              expect(subject).to eq [user2_row, user1_row, user3_row]
            end
          end

          context "when a user is part of a blacklisted group" do
            before { fixtures.group("foobar").users(user1).blacklist }

            it "is included in results" do
              expect(subject).to eq [user2_row, user1_row, user3_row]
            end
          end

          context "when limiting results" do
            let(:limit) { 2 }

            it "is a limited list of users" do
              expect(subject).to eq [user2_row, user1_row]
            end
          end

          context "when searching by email" do
            let(:query) { "acme.com" }

            it "is a list of users that match the query" do
              expect(subject).to eq [user2_row, user1_row]
            end

            context "when the email does not exist" do
              let(:query) { "xyz@xyz.com" }

              it_behaves_like :no_results
            end
          end

          context "when searching by name" do
            let(:query) { "foo" }

            it "is a list of users that match the query" do
              expect(subject).to eq [user1_row]
            end

            context "when the name does not exist" do
              let(:query) { "Chris" }

              it_behaves_like :no_results
            end
          end

          context "when searching by tracking ID" do
            let(:query) { "123" }

            it "is a list of users that match the query" do
              expect(subject).to eq [user1_row]
            end

            context "when the tracking ID does not exist" do
              let(:query) { "99999" }

              it_behaves_like :no_results
            end
          end
        end
      end
    end

    describe "#user_adoption_rate" do
      let(:lookback) { 7 }

      subject do
        factory.users(
          profile_only: false,
          profile_id: profile.id,
          user_id: user.id,
          respect_blacklist: false,
          adoption_lookback: lookback,
          timezone: "UTC",
          include: {
            scoring_profile_events: true,
            overall_scored_events: true,
            recently_scored_events: true,
            adoption_rate_overall: true,
            adoption_rate_recent: true
          }
        ).first&.symbolize_keys
      end

      context "when the user does not exist" do
        let(:user) { double(:user, id: 1) }

        it "is empty" do
          expect(subject).to be_nil
        end

        context "when the user exists and is active" do
          let(:user) { fixtures.user("123").profiles(profile) }

          before do
            user.events_by_day(
              page_view: [-1, -3, -8],
              signed_up: [0],
              ran_report: [-8],
            ).events_all_time(
              page_view: 3,
              signed_up: 1,
              ran_report: 1
            )
          end

          context "when the events are not scored events" do
            it "is a set of zero counts" do
              expect(subject).to eq(
                scoring_profile_events: 0,
                overall_scored_events: 0,
                recently_scored_events: 0,
                adoption_rate_overall: 0.0,
                adoption_rate_recent: 0.0
              )
            end
          end

          context "when the events are scored events" do
            before do
              profile.weights(page_view: 1, signed_up: 10, ran_report: 100, setup_integration: 1000)
            end

            context "when lookback is one week" do
              it "is a set of counts" do
                expect(subject).to eq(
                  scoring_profile_events: 4,
                  overall_scored_events: 3,
                  recently_scored_events: 2, # page_view + signed_up
                  adoption_rate_overall: 0.75,
                  adoption_rate_recent: 0.5
                )
              end
            end

            context "when lookback is 30 days" do
              let(:lookback) { 30 }

              it "is a set of counts" do
                expect(subject).to eq(
                  scoring_profile_events: 4,
                  overall_scored_events: 3,
                  recently_scored_events: 3, # page_view + signed_up + ran_report
                  adoption_rate_overall: 0.75,
                  adoption_rate_recent: 0.75
                )
              end
            end

            context "when lookback is today only" do
              let(:lookback) { 0 }

              it "is a set of counts" do
                expect(subject).to eq(
                  scoring_profile_events: 4,
                  overall_scored_events: 3,
                  recently_scored_events: 1, # signed_up
                  adoption_rate_overall: 0.75,
                  adoption_rate_recent: 0.25
                )
              end

              context "when the user is blacklisted" do
                before { user.blacklist }

                it "is included in results" do
                  expect(subject).to eq(
                    scoring_profile_events: 4,
                    overall_scored_events: 3,
                    recently_scored_events: 1,
                    adoption_rate_overall: 0.75,
                    adoption_rate_recent: 0.25
                  )
                end
              end

              context "when the user is part of a blacklisted group" do
                before { fixtures.group("acme").users(user).blacklist }

                it "is included in results" do
                  expect(subject).to eq(
                    scoring_profile_events: 4,
                    overall_scored_events: 3,
                    recently_scored_events: 1,
                    adoption_rate_overall: 0.75,
                    adoption_rate_recent: 0.25
                  )
                end
              end
            end
          end
        end
      end
    end
  end

  describe "filtering on steps" do
    let!(:activation) { create(:activation, score: score, scope: "user", steps: steps) }
    let!(:score) { create(:score, product: product, id: profile.id) }
    let!(:user1) { fixtures.user("123").events_all_time(visited_site: 1) }
    let!(:user2) { fixtures.user("456").events_all_time(visited_site: 1, ran_report: 1) }
    let!(:user3) { fixtures.user("789") }
    let(:product) { create(:product) }
    let(:steps) do
      [
        { type: "event", event: "visited_site" },
        { type: "event", event: "ran_report" }
      ]
    end
    let(:steps_exclude) { nil }
    let(:steps_include) { nil }

    subject do
      factory.users(
        profile_id: profile.id,
        activation_factory: ActivationFactory.new(product),
        order_by: :activation_rate,
        steps_exclude: steps_exclude,
        steps_include: steps_include,
        include: {
          id: true,
          activation_rate: true
        }
      ).map(&:symbolize_keys)
    end

    describe "when including a step" do
      let(:steps_include) { [0] }

      it "filters by that step" do
        should eq [
          { activation_rate: 1.0, id: user2.id },
          { activation_rate: 0.5, id: user1.id }
        ]
      end
    end

    describe "when including multiple steps" do
      let(:steps_include) { [0, 1] }

      it { should eq [{ activation_rate: 1.0, id: user2.id }] }
    end

    describe "when excluding a step" do
      let(:steps_exclude) { [1] }

      it "filters by that step" do
        should eq [
          { activation_rate: 0.5, id: user1.id },
          { activation_rate: 0.0, id: user3.id }
        ]
      end
    end

    describe "when excluding multiple steps" do
      let(:steps_exclude) { [0, 1] }

      it { should eq [{ activation_rate: 0.0, id: user3.id }] }
    end

    describe "filtering by activation_rate" do
      let(:activation_filter) { [1] }

      subject do
        factory.users(
          activation_factory: ActivationFactory.new(product),
          activation_filter: activation_filter,
          order_by: :activation_rate,
          profile_id: profile.id,
          include: {
            id: true,
            activation_rate: true
          }
        ).map(&:symbolize_keys)
      end

      it { should eq [{ activation_rate: 0.5, id: user1.id }] }

      describe "with multiple activation_rates" do
        let(:activation_filter) { [0, 1] }

        it do
          should eq [
            { activation_rate: 0.5, id: user1.id },
            { activation_rate: 0.0, id: user3.id }
          ]
        end
      end
    end
  end

  describe "#newly_active" do
    let!(:score) { create(:score, product: product, id: profile.id) }
    let!(:user1) do
      fixtures
        .user("123", 1)
        .profiles(profile)
        .calculations(profile, score: 1)
    end
    let!(:user2) do
      fixtures
        .user("456", 2)
        .profiles(profile)
        .calculations(profile, score: 1, score_last_period: 0)
    end
    let!(:user3) do
      fixtures
        .user("789")
        .profiles(profile)
        .calculations(profile, score_last_period: 1)
    end
    let(:product) { create(:product) }

    subject do
      factory.users(
        newly_active: true,
        profile_id: profile.id,
        include: {
          id: true
        }
      ).map(&:symbolize_keys)
    end

    it { should eq [{ id: user1.id }, { id: user2.id }] }
  end

  describe "#newly_inactive" do
    let!(:score) { create(:score, product: product, id: profile.id) }
    let!(:user1) do
      fixtures
        .user("123", 1)
        .profiles(profile)
        .calculations(profile, score: 1)
    end
    let!(:user2) do
      fixtures
        .user("456", 2)
        .profiles(profile)
        .calculations(profile, score: 0, score_last_period: 1)
    end
    let!(:user3) do
      fixtures
        .user("789", 3)
        .profiles(profile)
        .calculations(profile, score_last_period: 1)
    end
    let(:product) { create(:product) }

    subject do
      factory.users(
        newly_inactive: true,
        profile_id: profile.id,
        include: {
          id: true
        }
      ).map(&:symbolize_keys)
    end

    it { should eq [{ id: user2.id }, { id: user3.id }] }
  end

  describe "#recently_engaged" do
    let!(:score) { create(:score, product: product, id: profile.id) }
    let!(:user1) do
      fixtures
        .user("123", 1)
        .profiles(profile)
        .calculations(profile, score_change: 0.3)
    end
    let!(:user2) do
      fixtures
        .user("456", 2)
        .profiles(profile)
        .calculations(profile, score_change: 1)
    end
    let!(:user3) do
      fixtures
        .user("789", 3)
        .profiles(profile)
    end
    let(:product) { create(:product) }

    subject do
      factory.users(
        order_by: :score_change,
        profile_id: profile.id,
        recently_engaged: true,
        include: {
          id: true,
          score_change: true
        }
      ).map(&:symbolize_keys)
    end

    it do
      should eq [
        { id: user2.id, score_change: 1.0 },
        { id: user1.id, score_change: 0.30000001192092896 }
      ]
    end
  end

  describe "#recently_disengaged" do
    let!(:score) { create(:score, product: product, id: profile.id) }
    let!(:user1) do
      fixtures
        .user("123", 1)
        .profiles(profile)
        .calculations(profile, score_change: -0.29)
    end
    let!(:user2) do
      fixtures
        .user("456", 2)
        .profiles(profile)
        .calculations(profile, score_change: -1)
    end
    let!(:user3) do
      fixtures
        .user("789", 3)
        .profiles(profile)
    end
    let(:product) { create(:product) }

    subject do
      factory.users(
        desc: false,
        order_by: :score_change,
        profile_id: profile.id,
        recently_disengaged: true,
        include: {
          id: true,
          score_change: true
        }
      ).map(&:symbolize_keys)
    end

    it do
      should eq [
        { id: user2.id, score_change: -1.0 },
        { id: user1.id, score_change: -0.28999999165534973 }
      ]
    end
  end

  describe "#group_url" do
    let!(:group) { fixtures.group("acme").users(user) }
    let!(:user) { fixtures.user("123", 1).profiles(profile) }

    subject do
      factory.users(
        profile_id: profile.id,
        include: {
          group_url: true
        }
      ).first
    end

    it { should eq({ "group_url" => "https://app.sherlockscore.com/scores/#{profile.id}/accounts/#{group.id}" }) }

    describe "with no group" do
      let!(:group) { fixtures.group("acme") }

      it { should eq({ "group_url" => nil }) }
    end
  end

  describe "#owner_name" do
    let!(:user) do
      fixtures.user("test")
    end

    subject do
      factory.users(
        owner_name_trait: :owner_name,
        include: {
          owner_name: true
        }
      ).first
    end

    it { should eq({ "owner_name" => "No Owner" }) }

    describe "when a name trait is present" do
      let!(:user) do
        fixtures.user("test").traits(owner_name: "Example")
      end

      it { should eq({ "owner_name" => "Example" }) }
    end

    describe "with a group trait set" do
      let!(:group) do
        fixtures
          .group("acme")
          .traits(owner_name: "Account Owner")
          .users(user)
      end

      it { should eq({ "owner_name" => "Account Owner" }) }
    end

    describe "with a custom name trait" do
      let!(:user) do
        fixtures.user("test").traits(hubspot_owner_name: "Example")
      end

      subject do
        factory.users(
          owner_name_trait: :hubspot_owner_name,
          include: {
            owner_name: true
          }
        ).first
      end

      it { should eq({ "owner_name" => "Example" }) }
    end
  end

  describe "#owner_name_trait" do
    subject do
      factory.users(
        owner_name_trait: :owner_name,
        include: {
          owner_name_trait: true
        }
      ).first
    end

    describe "when the user name trait has a value" do
      let!(:user) do
        fixtures.user("test").traits(owner_name: "Text")
      end

      it { should eq({ "owner_name_trait" => "owner_name" }) }
    end

    describe "with a group trait set" do
      let!(:group) do
        fixtures
          .group("acme")
          .traits(owner_name: "Account Owner")
          .users(user)
      end
      let(:user) { fixtures.user("test") }

      it { should eq({ "owner_name_trait" => "owner_name" }) }
    end
  end

  describe "#owner_email" do
    let!(:user) { fixtures.user("test") }

    subject { factory.users(include: { owner_email: true }).first }

    it { should eq({ "owner_email" => nil }) }

    describe "when an email trait is present" do
      let!(:user) do
        fixtures.user("test").traits(owner_email: "test@example.com")
      end

      it { should eq({ "owner_email" => "test@example.com" }) }
    end

    describe "with a custom email trait" do
      let!(:user) do
        fixtures.user("test").traits(hubspot_owner_email: "hubspot@example.com")
      end

      subject do
        factory.users(
          owner_email_trait: :hubspot_owner_email,
          include: { owner_email: true }
        )
          .first
      end

      it { should eq({ "owner_email" => "hubspot@example.com" }) }
    end

    describe "with a group trait set" do
      let!(:group) do
        fixtures
          .group("acme")
          .traits(owner_email: "group.owner@example.com")
          .users(user)
      end
      let(:user) { fixtures.user("test") }

      it { should eq({ "owner_email" => "group.owner@example.com" }) }
    end
  end

  describe "when a user has triggered email_sent" do
    let!(:alert) do
      create :alert,
             custom_filter: custom_filter,
             filter_type: "custom",
             name: "Email",
             product: score.product,
             scope: "user",
             score_id: score.id
    end
    let!(:first_user) do
      fixtures
        .user("first", 1)
        .events_all_time("sherlock_email_sent:#{alert.id}" => 1)
        .profiles(profile)
    end
    let!(:other_user) do
      fixtures
        .user("other", 2)
        .events_all_time(event: 1)
        .profiles(profile)
    end
    let!(:score) { create(:score, product: product, id: profile.id) }
    let!(:target) { create(:target, alert: alert,  name: :email) }
    let(:custom_filter) do
      {
        operands: [
          { event: "event name", frequency_value: 1, type: "event" }
        ],
        type: "and"
      }
    end
    let(:product) { create(:product) }

    subject do
      factory.users(
        email_sent: alert.id,
        profile_id: profile.id
      ).map(&:symbolize_keys)
    end

    it { should eq [{ id: other_user.id }] }
  end

  describe "#custom filter" do
    let!(:score) { create(:score, product: product, id: profile.id) }
    let!(:user1) do
      fixtures
        .user("123", 1)
        .traits(city: "San Francisco", email: "foo2@bar.com")
        .profiles(profile)
    end
    let!(:user2) do
      fixtures
        .user("456", 2)
        .profiles(profile)
        .traits(city: "Marin", email: "foo3@bar.com")

    end
    let!(:user3) do
      fixtures
        .user("789", 3)
        .traits(city: "San Diego", email: "foo1@bar.com")
        .profiles(profile)
    end
    let(:product) { create(:product) }

    subject do
      factory.users(
        desc: false,
        profile_id: profile.id,
        include: {
          id: true,
          email: true,
        },
        custom_filter: {
          operands: [
            {
              comparison_mode: "contains",
              comparison_string: "san",
              negate: false,
              property: "city",
              type: "property"
            },
          ],
          type: "or"
        }
      ).map(&:symbolize_keys)
    end

    it do
      should eq [
        { id: user1.id, email: "foo2@bar.com" },
        { id: user3.id, email: "foo1@bar.com" }
      ]
    end
  end
end
