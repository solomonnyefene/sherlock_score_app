require "rails_helper"

RSpec.describe Query::Events do
  let(:profile) { fixtures.profile(1) }

  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe "legacy accessors" do
    describe "#find_event" do
      let(:lookback) { 7 }
      let(:lookback_yesterday) { false }

      subject do
        factory.events(
          event_id: event.id,
          lookback: lookback,
          lookback_yesterday: lookback_yesterday,
          profile_id: profile.id,
          timezone: "UTC",
          include: {
            avg_times_per_user: true,
            avg_user_score: true,
            count: true,
            id: true,
            name: true,
            score: true,
            user_count: true
          }
        ).first&.symbolize_keys
      end

      context "when the event does not exist" do
        let(:event) { double(:event, id: 1) }

        it "is nil" do
          expect(subject).to be_nil
        end
      end

      context "when the event exists" do
        let!(:event) { fixtures.event(:page_view, id = 1) }

        context "when there are no users" do
          it "is event details" do
            expect(subject).to eq(
              avg_times_per_user: 0.0,
              avg_user_score: 0.0,
              count: 0,
              id: 1,
              name: "page_view",
              score: 0.0,
              user_count: 0
            )
          end
        end

        context "when there are users" do
          let!(:user1) { fixtures.user("123") }
          let!(:user2) { fixtures.user("456") }
          let!(:user3) { fixtures.user("789") }

          context "when the users are inactive" do
            it "is event details" do
              expect(subject).to eq(
                avg_times_per_user: 0.0,
                avg_user_score: 0.0,
                count: 0,
                id: 1,
                name: "page_view",
                score: 0.0,
                user_count: 0
              )
            end
          end

          context "when the users are active" do
            before do
              user1
                .events_by_day(page_view: [0, -1, -2, -3, -7, -8])
                .events_all_time(page_view: 6)
                .calculations(profile, score: 1.0)

              user2
                .events_by_day(page_view: [0])
                .events_all_time(page_view: 1)
                .calculations(profile, score: 0.5)

              user3
                .events_all_time(page_view: 2)
                .calculations(profile, score: 0.0)
            end

            context "when the users are not part of the profile" do
              it "is event details" do
                expect(subject).to eq(
                  id: 1,
                  name: "page_view",
                  user_count: 0,
                  count: 0,
                  avg_times_per_user: 0.0,
                  avg_user_score: 0.0,
                  score: 0.0
                )
              end
            end

            context "when the users are part of the profile" do
              before do
                user1.profiles(profile)
                user2.profiles(profile)
                user3.profiles(profile)
              end

              context "when the lookback is one week" do
                it "is event details" do
                  expect(subject).to eq(
                    id: 1,
                    name: "page_view",
                    user_count: 2,
                    count: 6,
                    avg_times_per_user: 3.0,
                    avg_user_score: 0.75,
                    score: 0.0
                  )
                end

                context "when the event is part of the scoring profile" do
                  before { fixtures.profile(profile).weights(page_view: 10) }

                  it "includes the total score" do
                    expect(subject).to eq(
                      id: 1,
                      name: "page_view",
                      user_count: 2,
                      count: 6,
                      avg_times_per_user: 3.0,
                      avg_user_score: 0.75,
                      score: 60.0
                    )
                  end
                end

                context "when the lookback is today" do
                  let(:lookback) { 0 }

                  it "is event details" do
                    expect(subject).to eq(
                      id: 1,
                      name: "page_view",
                      user_count: 2,
                      count: 2,
                      avg_times_per_user: 1.0,
                      avg_user_score: 0.75,
                      score: 0.0
                    )
                  end

                  context "when a user is blacklisted" do
                    before { user1.blacklist }

                    it "is omitted from results" do
                      expect(subject).to eq(
                        id: 1,
                        name: "page_view",
                        user_count: 1,
                        count: 1,
                        avg_times_per_user: 1.0,
                        avg_user_score: 0.5,
                        score: 0.0
                      )
                    end
                  end

                  context "when a user is part of a blacklisted group" do
                    before { fixtures.group("acme").users(user1).blacklist }

                    it "is omitted from results" do
                      expect(subject).to eq(
                        id: 1,
                        name: "page_view",
                        user_count: 1,
                        count: 1,
                        avg_times_per_user: 1.0,
                        avg_user_score: 0.5,
                        score: 0.0
                      )
                    end
                  end
                end

                describe "when lookback is yesterday only" do
                  let(:lookback) { 1 }
                  let(:lookback_yesterday) { true }

                  it "only counts activity from yesterday" do
                    is_expected.to match(a_hash_including(count: 1))
                  end
                end

                context "when the lookback is unlimited" do
                  let(:lookback) { -1 }

                  it "is event details" do
                    expect(subject).to eq(
                      id: 1,
                      name: "page_view",
                      user_count: 3,
                      count: 9,
                      avg_times_per_user: 3.0,
                      avg_user_score: 0.5,
                      score: 0.0
                    )
                  end
                end
              end
            end
          end
        end
      end
    end

    describe "#events_by_type" do
      let(:events) { :all }
      let(:lookback) { 7 }
      let(:options) { {} }

      def round(f)
        f.round(4)
      end

      subject do
        factory.events(
          profile_id: profile.id,
          lookback: lookback,
          user_id: options[:user_id],
          group_id: options[:group_id],
          user_segment: options[:user_segment],
          group_segment: options[:group_segment],
          active_users: options[:active_users],
          profile_only: events.to_sym == :scored,
          non_profile_only: events.to_sym == :nonscored,
          respect_user_blacklist: options[:user_id].nil?,
          respect_group_blacklist: options[:user_id].nil? && options[:group_id].nil?,
          timezone: "UTC",
          include: {
            id: true,
            name: true,
            weight: true,
            count: true,
            user_count: true,
            group_count: true,
            score: true,
            avg_user_score: true,
            avg_group_score: true,
            avg_times_per_user: true,
            avg_times_per_group: true,
            percentage_of_total_score: true
          },
          order_by: options[:by] || "user_count",
          desc: options[:order].nil? || options[:order].casecmp("desc").zero?,
          limit: options[:limit],
          offset: options[:offset]
        ).map do |row|
          row = row.symbolize_keys

          row.each do |key, value|
            if value.is_a?(BigDecimal)
              value = value.to_f
            end
            if value.is_a?(Float)
              value = round(value)
            end
            row[key] = value
          end

          row
        end
      end

      context "when there are no events" do
        it_behaves_like :no_results
      end

      context "when events exists" do
        let!(:page_view) { fixtures.event(:page_view, id = 1) }
        let!(:signed_up) { fixtures.event(:signed_up, id = 2) }
        let!(:ran_report) { fixtures.event(:ran_report, id = 3) }

        context "when there are no users" do
          it "is a list of events" do
            expect(subject).to eq [
              {
                id: 1,
                name: "page_view",
                user_count: 0,
                count: 0,
                avg_times_per_user: 0.0,
                avg_user_score: 0.0,
                weight: 0.0,
                score: 0,
                group_count: 0,
                avg_times_per_group: 0.0,
                avg_group_score: 0.0,
                percentage_of_total_score: 0.0
              },
              {
                id: 2,
                name: "signed_up",
                user_count: 0,
                count: 0,
                avg_times_per_user: 0.0,
                avg_user_score: 0.0,
                weight: 0.0,
                score: 0,
                group_count: 0,
                avg_times_per_group: 0.0,
                avg_group_score: 0.0,
                percentage_of_total_score: 0.0
              },
              {
                id: 3,
                name: "ran_report",
                user_count: 0,
                count: 0,
                avg_times_per_user: 0.0,
                avg_user_score: 0.0,
                weight: 0.0,
                score: 0,
                group_count: 0,
                avg_group_score: 0.0,
                avg_times_per_group: 0.0,
                percentage_of_total_score: 0.0
              }
            ]
          end
        end

        context "when there are users and groups" do
          let!(:user1) { fixtures.user("123") }
          let!(:user2) { fixtures.user("456") }
          let!(:user3) { fixtures.user("789") }
          let!(:user4) { fixtures.user("000") }

          let!(:group1) { fixtures.group("acme") }
          let!(:group2) { fixtures.group("xyz") }

          context "when the users are inactive" do
            it "is a list of events" do
              expect(subject).to eq [
                {
                  id: 1,
                  name: "page_view",
                  user_count: 0,
                  count: 0,
                  avg_times_per_user: 0.0,
                  avg_user_score: 0.0,
                  weight: 0.0,
                  score: 0,
                  group_count: 0,
                  avg_times_per_group: 0.0,
                  avg_group_score: 0.0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: 2,
                  name: "signed_up",
                  user_count: 0,
                  count: 0,
                  avg_times_per_user: 0.0,
                  avg_user_score: 0.0,
                  weight: 0.0,
                  score: 0,
                  group_count: 0,
                  avg_times_per_group: 0.0,
                  avg_group_score: 0.0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: 3,
                  name: "ran_report",
                  user_count: 0,
                  count: 0,
                  avg_times_per_user: 0.0,
                  avg_user_score: 0.0,
                  weight: 0.0,
                  score: 0,
                  group_count: 0,
                  avg_times_per_group: 0.0,
                  avg_group_score: 0.0,
                  percentage_of_total_score: 0.0
                }
              ]
            end
          end

          context "when the users are active" do
            before do
              user1
                .events_by_day(
                  page_view: [0, -1, -2, -3, -7, -8],
                  ran_report: -1
                )
                .events_all_time(
                  page_view: 6,
                  ran_report: 1
                )
                .calculations(profile, score: 1.0, last_seen: -1)

              user2
                .events_by_day(
                  page_view: [0],
                  ran_report: [0, -1]
                )
                .events_all_time(
                  page_view: 1,
                  ran_report: 2,
                  signed_up: 10
                )
                .calculations(profile, score: 0.5, last_seen: 0)

              user3
                .events_by_day(
                  signed_up: [0, 0, 0, 0],
                  ran_report: [-1, -2, -3, -7]
                )
                .events_all_time(
                  page_view: 2,
                  ran_report: 3,
                  signed_up: 4
                )
                .calculations(profile, score: 0.0, last_seen: 0)

              user4
                .events_all_time(page_view: 100, ran_report: 100)

              profile.weights(ran_report: 20, signed_up: 5)

              group1
                .users(user1)
                .calculations(profile, score: 1.0)

              group2
                .users(user3, user4)
                .calculations(profile, score: 0.25)
            end

            context "when the users are not part of the profile" do
              it "is a list of events" do
                expect(subject).to eq [
                  {
                    id: 1,
                    name: "page_view",
                    user_count: 0,
                    count: 0,
                    avg_times_per_user: 0.0,
                    avg_user_score: 0.0,
                    weight: 0.0,
                    score: 0,
                    group_count: 0,
                    avg_times_per_group: 0.0,
                    avg_group_score: 0.0,
                    percentage_of_total_score: 0.0
                  },
                  {
                    id: 2,
                    name: "signed_up",
                    user_count: 0,
                    count: 0,
                    avg_times_per_user: 0.0,
                    avg_user_score: 0.0,
                    weight: 5,
                    score: 0,
                    group_count: 0,
                    avg_times_per_group: 0.0,
                    avg_group_score: 0.0,
                    percentage_of_total_score: 0.0
                  },
                  {
                    id: 3,
                    name: "ran_report",
                    user_count: 0,
                    count: 0,
                    avg_times_per_user: 0.0,
                    avg_user_score: 0.0,
                    weight: 20,
                    score: 0,
                    group_count: 0,
                    avg_times_per_group: 0.0,
                    avg_group_score: 0.0,
                    percentage_of_total_score: 0.0
                  }
                ]
              end
            end

            context "when the users are part of the profile" do
              before do
                user1.profiles(profile)
                user2.profiles(profile)
                user3.profiles(profile)
                # user4 is not part of the profile
              end

              context "when the lookback is one week" do
                it "is a list of events" do
                  expect(subject).to eq [
                    {
                      id: 3,
                      name: "ran_report",
                      user_count: 3,
                      count: 7,
                      avg_times_per_user: round(7.0 / 3.0),
                      avg_user_score: 0.5,
                      weight: 20.0,
                      score: 140.0,
                      group_count: 2,
                      avg_times_per_group: 7.0 / 2,
                      avg_group_score: 0.625,
                      percentage_of_total_score: 0.875,
                    },
                    {
                      id: 1,
                      name: "page_view",
                      user_count: 2,
                      count: 6,
                      avg_times_per_user: 3.0,
                      avg_user_score: 0.75,
                      weight: 0.0,
                      score: 0.0,
                      group_count: 1,
                      avg_times_per_group: 6.0,
                      avg_group_score: 1.0,
                      percentage_of_total_score: 0.0
                    },
                    {
                      id: 2,
                      name: "signed_up",
                      user_count: 1,
                      count: 4,
                      avg_times_per_user: 4.0,
                      avg_user_score: 0.0,
                      weight: 5.0,
                      score: 20.0,
                      group_count: 1,
                      avg_times_per_group: 4.0,
                      avg_group_score: 0.25,
                      percentage_of_total_score: 0.125
                    }
                  ]
                end

                context "when the lookback is today" do
                  let(:lookback) { 0 }

                  it "is a list of events" do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: "page_view",
                        user_count: 2,
                        count: 2,
                        avg_times_per_user: 1.0,
                        avg_user_score: 0.75,
                        weight: 0.0,
                        score: 0,
                        group_count: 1,
                        avg_times_per_group: 2.0,
                        avg_group_score: 1.0,
                        percentage_of_total_score: 0.0
                      },
                      {
                        id: 2,
                        name: "signed_up",
                        user_count: 1,
                        count: 4,
                        avg_times_per_user: 4.0,
                        avg_user_score: 0.0,
                        weight: 5,
                        score: 20,
                        group_count: 1,
                        avg_times_per_group: 4.0,
                        avg_group_score: 0.25,
                        percentage_of_total_score: 0.5
                      },
                      {
                        id: 3,
                        name: "ran_report",
                        user_count: 1,
                        count: 1,
                        avg_times_per_user: 1.0,
                        avg_user_score: 0.5,
                        weight: 20,
                        score: 20,
                        group_count: 0,
                        avg_times_per_group: 0.0,
                        avg_group_score: 0.0,
                        percentage_of_total_score: 0.5
                      }
                    ]
                  end

                  context "when paginating results" do
                    let(:options) { { limit: limit, offset: offset } }

                    let(:limit) { 2 }

                    context "when starting at zero" do
                      let(:offset) { 0 }

                      it "is a list of events" do
                        expect(subject).to eq [
                          {
                            id: 1,
                            name: "page_view",
                            user_count: 2,
                            count: 2,
                            avg_times_per_user: 1.0,
                            avg_user_score: 0.75,
                            weight: 0.0,
                            score: 0,
                            group_count: 1,
                            avg_times_per_group: 2.0,
                            avg_group_score: 1.0,
                            percentage_of_total_score: 0.0
                          },
                          {
                            id: 2,
                            name: "signed_up",
                            user_count: 1,
                            count: 4,
                            avg_times_per_user: 4.0,
                            avg_user_score: 0.0,
                            weight: 5,
                            score: 20,
                            group_count: 1,
                            avg_times_per_group: 4.0,
                            avg_group_score: 0.25,
                            percentage_of_total_score: 0.5
                          }
                        ]
                      end
                    end

                    context "when starting at one" do
                      let(:offset) { 1 }

                      it "is a list of events" do
                        expect(subject).to eq [
                          {
                            id: 2,
                            name: "signed_up",
                            user_count: 1,
                            count: 4,
                            avg_times_per_user: 4.0,
                            avg_user_score: 0.0,
                            weight: 5,
                            score: 20,
                            group_count: 1,
                            avg_times_per_group: 4.0,
                            avg_group_score: 0.25,
                            percentage_of_total_score: 0.5
                          },
                          {
                            id: 3,
                            name: "ran_report",
                            user_count: 1,
                            count: 1,
                            avg_times_per_user: 1.0,
                            avg_user_score: 0.5,
                            weight: 20,
                            score: 20,
                            group_count: 0,
                            avg_times_per_group: 0.0,
                            avg_group_score: 0.0,
                            percentage_of_total_score: 0.5
                          }
                        ]
                      end
                    end
                  end

                  context "when sorting by a custom column" do
                    let(:options) { { by: by, order: order } }

                    context "when sorting by name" do
                      let(:by) { "name" }

                      context "when sorting in ascending order" do
                        let(:order) { "ASC" }

                        it "is a list of events in sorted order" do
                          expect(subject).to eq [
                            {
                              id: 1,
                              name: "page_view",
                              user_count: 2,
                              count: 2,
                              avg_times_per_user: 1.0,
                              avg_user_score: 0.75,
                              weight: 0.0,
                              score: 0,
                              group_count: 1,
                              avg_times_per_group: 2.0,
                              avg_group_score: 1.0,
                              percentage_of_total_score: 0.0
                            },
                            {
                              id: 3,
                              name: "ran_report",
                              user_count: 1,
                              count: 1,
                              avg_times_per_user: 1.0,
                              avg_user_score: 0.5,
                              weight: 20,
                              score: 20,
                              group_count: 0,
                              avg_times_per_group: 0.0,
                              avg_group_score: 0.0,
                              percentage_of_total_score: 0.5
                            },
                            {
                              id: 2,
                              name: "signed_up",
                              user_count: 1,
                              count: 4,
                              avg_times_per_user: 4.0,
                              avg_user_score: 0.0,
                              weight: 5,
                              score: 20,
                              group_count: 1,
                              avg_times_per_group: 4.0,
                              avg_group_score: 0.25,
                              percentage_of_total_score: 0.5
                            }
                          ]
                        end
                      end

                      context "when sorting in descending order" do
                        let(:order) { "DESC" }

                        it "is a list of events in sorted order" do
                          expect(subject).to eq [
                            {
                              id: 2,
                              name: "signed_up",
                              user_count: 1,
                              count: 4,
                              avg_times_per_user: 4.0,
                              avg_user_score: 0.0,
                              weight: 5,
                              score: 20,
                              group_count: 1,
                              avg_times_per_group: 4.0,
                              avg_group_score: 0.25,
                              percentage_of_total_score: 0.5
                            },
                            {
                              id: 3,
                              name: "ran_report",
                              user_count: 1,
                              count: 1,
                              avg_times_per_user: 1.0,
                              avg_user_score: 0.5,
                              weight: 20,
                              score: 20,
                              group_count: 0,
                              avg_times_per_group: 0.0,
                              avg_group_score: 0.0,
                              percentage_of_total_score: 0.5
                            },
                            {
                              id: 1,
                              name: "page_view",
                              user_count: 2,
                              count: 2,
                              avg_times_per_user: 1.0,
                              avg_user_score: 0.75,
                              weight: 0.0,
                              score: 0,
                              group_count: 1,
                              avg_times_per_group: 2.0,
                              avg_group_score: 1.0,
                              percentage_of_total_score: 0.0
                            }
                          ]
                        end
                      end
                    end
                  end

                  context "when only considering scored events" do
                    let(:events) { :scored }

                    it "is a list of scored events" do
                      expect(subject).to eq [
                        {
                          id: 2,
                          name: "signed_up",
                          user_count: 1,
                          count: 4,
                          avg_times_per_user: 4.0,
                          avg_user_score: 0.0,
                          weight: 5,
                          score: 20,
                          group_count: 1,
                          avg_times_per_group: 4.0,
                          avg_group_score: 0.25,
                          percentage_of_total_score: 0.5
                        },
                        {
                          id: 3,
                          name: "ran_report",
                          user_count: 1,
                          count: 1,
                          avg_times_per_user: 1.0,
                          avg_user_score: 0.5,
                          weight: 20,
                          score: 20,
                          group_count: 0,
                          avg_times_per_group: 0.0,
                          avg_group_score: 0.0,
                          percentage_of_total_score: 0.5
                        }
                      ]
                    end
                  end

                  context "when only considering unscored events" do
                    let(:events) { :nonscored }

                    it "is a list of scored events" do
                      expect(subject).to eq [
                        {
                          id: 1,
                          name: "page_view",
                          user_count: 2,
                          count: 2,
                          avg_times_per_user: 1.0,
                          avg_user_score: 0.75,
                          weight: 0.0,
                          score: 0,
                          group_count: 1,
                          avg_times_per_group: 2.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 0.0
                        }
                      ]
                    end
                  end

                  context "when a user is blacklisted" do
                    before { user2.blacklist }

                    it "is omitted from results" do
                      expect(subject).to eq [
                        {
                          id: 1,
                          name: "page_view",
                          user_count: 1,
                          count: 1,
                          avg_times_per_user: 1.0,
                          avg_user_score: 1.0,
                          weight: 0.0,
                          score: 0,
                          group_count: 1,
                          avg_times_per_group: 1.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 0.0
                        },
                        {
                          id: 2,
                          name: "signed_up",
                          user_count: 1,
                          count: 4,
                          avg_times_per_user: 4.0,
                          avg_user_score: 0.0,
                          weight: 5,
                          score: 20.0,
                          group_count: 1,
                          avg_times_per_group: 4.0,
                          avg_group_score: 0.25,
                          percentage_of_total_score: 1
                        },
                        {
                          id: 3,
                          name: "ran_report",
                          user_count: 0,
                          count: 0,
                          avg_times_per_user: 0.0,
                          avg_user_score: 0.0,
                          weight: 20,
                          score: 0,
                          group_count: 0,
                          avg_times_per_group: 0.0,
                          avg_group_score: 0.0,
                          percentage_of_total_score: 0.0
                        }
                      ]
                    end
                  end

                  context "when a user is part of a blacklisted group" do
                    before { fixtures.group("foobar").users(user2).blacklist }

                    it "is omitted from results" do
                      expect(subject).to eq [
                        {
                          id: 1,
                          name: "page_view",
                          user_count: 1,
                          count: 1,
                          avg_times_per_user: 1.0,
                          avg_user_score: 1.0,
                          weight: 0.0,
                          score: 0,
                          group_count: 1,
                          avg_times_per_group: 1.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 0.0
                        },
                        {
                          id: 2,
                          name: "signed_up",
                          user_count: 1,
                          count: 4,
                          avg_times_per_user: 4.0,
                          avg_user_score: 0.0,
                          weight: 5,
                          score: 20.0,
                          group_count: 1,
                          avg_times_per_group: 4.0,
                          avg_group_score: 0.25,
                          percentage_of_total_score: 1
                        },
                        {
                          id: 3,
                          name: "ran_report",
                          user_count: 0,
                          count: 0,
                          avg_times_per_user: 0.0,
                          avg_user_score: 0.0,
                          weight: 20,
                          score: 0,
                          group_count: 0,
                          avg_times_per_group: 0.0,
                          avg_group_score: 0.0,
                          percentage_of_total_score: 0.0
                        }
                      ]
                    end
                  end
                end

                context "when the lookback is unlimited" do
                  let(:lookback) { -1 }

                  it "is a list of events" do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: "page_view",
                        user_count: 3,
                        count: 9,
                        avg_times_per_user: 3.0,
                        avg_user_score: 0.5,
                        weight: 0.0,
                        score: 0,
                        group_count: 2,
                        avg_times_per_group: 4.5,
                        avg_group_score: 0.625,
                        percentage_of_total_score: 0.0
                      },
                      {
                        id: 3,
                        name: "ran_report",
                        user_count: 3,
                        count: 6,
                        avg_times_per_user: 2.0,
                        avg_user_score: 0.5,
                        weight: 20,
                        score: 120,
                        group_count: 2,
                        avg_times_per_group: 3.0,
                        avg_group_score: 0.625,
                        percentage_of_total_score: round(120.0 / 190.0)
                      },
                      {
                        id: 2,
                        name: "signed_up",
                        user_count: 2,
                        count: 14,
                        avg_times_per_user: 7.0,
                        avg_user_score: 0.25,
                        weight: 5,
                        score: 70,
                        group_count: 1,
                        avg_times_per_group: 14.0,
                        avg_group_score: 0.25,
                        percentage_of_total_score: round(70.0 / 190.0)
                      }
                    ]
                  end

                  context "when only considering active users" do
                    let(:options) { { active_users: true } }

                    it "is a list of events" do
                      expect(subject).to eq [
                        {
                          id: 1,
                          name: "page_view",
                          user_count: 3,
                          count: 9,
                          avg_times_per_user: 3.0,
                          avg_user_score: 0.5,
                          weight: 0.0,
                          score: 0,
                          group_count: 2,
                          avg_times_per_group: 4.5,
                          avg_group_score: 0.625,
                          percentage_of_total_score: 0.0
                        },
                        {
                          id: 3,
                          name: "ran_report",
                          user_count: 3,
                          count: 6,
                          avg_times_per_user: 2.0,
                          avg_user_score: 0.5,
                          weight: 20,
                          score: 120,
                          group_count: 2,
                          avg_times_per_group: 3.0,
                          avg_group_score: 0.625,
                          percentage_of_total_score: round(120.0 / 190.0)
                        },
                        {
                          id: 2,
                          name: "signed_up",
                          user_count: 2,
                          count: 14,
                          avg_times_per_user: 7.0,
                          avg_user_score: 0.25,
                          weight: 5,
                          score: 70,
                          group_count: 1,
                          avg_times_per_group: 14.0,
                          avg_group_score: 0.25,
                          percentage_of_total_score: round(70.0 / 190.0)
                        }
                      ]
                    end
                  end

                  context "when only considering users that belong to a user segment" do
                    before do
                      user1.segment(profile, 23)
                      user2.segment(profile, 23)
                    end

                    let(:options) { { user_segment: 23 } }

                    it "is a list of events" do
                      expect(subject).to eq [
                        {
                          id: 1,
                          name: "page_view",
                          user_count: 2,
                          count: 7,
                          avg_times_per_user: 3.5,
                          avg_user_score: 0.75,
                          weight: 0.0,
                          score: 0,
                          group_count: 1,
                          avg_times_per_group: 7.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 0.0
                        },
                        {
                          id: 3,
                          name: "ran_report",
                          user_count: 2,
                          count: 3,
                          avg_times_per_user: 1.5,
                          avg_user_score: 0.75,
                          weight: 20,
                          score: 60,
                          group_count: 1,
                          avg_times_per_group: 3.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: round(60.0 / 110.0)
                        },
                        {
                          id: 2,
                          name: "signed_up",
                          user_count: 1,
                          count: 10,
                          avg_times_per_user: 10.0,
                          avg_user_score: 0.5,
                          weight: 5,
                          score: 50,
                          group_count: 0,
                          avg_times_per_group: 0.0,
                          avg_group_score: 0.0,
                          percentage_of_total_score: round(50.0 / 110.0)
                        }
                      ]
                    end
                  end

                  context "when only considering users that belong to a particular group" do
                    let(:options) { { group_id: fixtures.group("acme").id } }

                    # note: only user1 belongs to the group

                    let(:expected_results) do
                      [
                        {
                          id: 1,
                          name: "page_view",
                          user_count: 1,
                          count: 6,
                          avg_times_per_user: 6.0,
                          avg_user_score: 1.0,
                          weight: 0.0,
                          score: 0,
                          group_count: 1,
                          avg_times_per_group: 6.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 0.0
                        },
                        {
                          id: 3,
                          name: "ran_report",
                          user_count: 1,
                          count: 1,
                          avg_times_per_user: 1.0,
                          avg_user_score: 1.0,
                          weight: 20,
                          score: 20,
                          group_count: 1,
                          avg_times_per_group: 1.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 1
                        },
                        {
                          id: 2,
                          name: "signed_up",
                          user_count: 0,
                          count: 0,
                          avg_times_per_user: 0.0,
                          avg_user_score: 0.0,
                          weight: 5,
                          score: 0,
                          group_count: 0,
                          avg_times_per_group: 0.0,
                          avg_group_score: 0.0,
                          percentage_of_total_score: 0.0
                        }
                      ]
                    end

                    it "is a list of events" do
                      expect(subject).to eq expected_results
                    end

                    context "when the group is blacklisted" do
                      before { fixtures.group("acme").blacklist }

                      it "is included in the calculations" do
                        expect(subject).to eq expected_results
                      end
                    end
                  end

                  context "when only considering event occurrences from a particular user" do
                    let(:options) { { user_id: user1.id } }

                    let(:expected_results) do
                      [
                        {
                          id: 1,
                          name: "page_view",
                          user_count: 1,
                          count: 6,
                          avg_times_per_user: 6.0,
                          avg_user_score: 1.0,
                          weight: 0.0,
                          score: 0,
                          group_count: 1,
                          avg_times_per_group: 6.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 0.0
                        },
                        {
                          id: 3,
                          name: "ran_report",
                          user_count: 1,
                          count: 1,
                          avg_times_per_user: 1.0,
                          avg_user_score: 1.0,
                          weight: 20,
                          score: 20,
                          group_count: 1,
                          avg_times_per_group: 1.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 1
                        },
                        {
                          id: 2,
                          name: "signed_up",
                          user_count: 0,
                          count: 0,
                          avg_times_per_user: 0.0,
                          avg_user_score: 0.0,
                          weight: 5,
                          score: 0,
                          group_count: 0,
                          avg_times_per_group: 0.0,
                          avg_group_score: 0.0,
                          percentage_of_total_score: 0.0
                        }
                      ]
                    end

                    it "is a list of events" do
                      expect(subject).to eq expected_results
                    end

                    context "when the user is blacklisted" do
                      before { user1.blacklist }

                      it "is included in calculations" do
                        expect(subject).to eq expected_results
                      end
                    end

                    context "when the user is part of a blacklisted group" do
                      before { fixtures.group("acme").blacklist }

                      it "is included in calculations" do
                        expect(subject).to eq expected_results
                      end
                    end
                  end

                  context "when only considering groups that belong to a particular segment" do
                    let(:options) { { group_segment: 23 } }

                    before { fixtures.group("acme").segment(profile, 23) }

                    it "is a list of events" do
                      expect(subject).to eq [
                        {
                          id: 1,
                          name: "page_view",
                          user_count: 1,
                          count: 6,
                          avg_times_per_user: 6.0,
                          avg_user_score: 1.0,
                          weight: 0.0,
                          score: 0,
                          group_count: 1,
                          avg_times_per_group: 6.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 0.0
                        },
                        {
                          id: 3,
                          name: "ran_report",
                          user_count: 1,
                          count: 1,
                          avg_times_per_user: 1.0,
                          avg_user_score: 1.0,
                          weight: 20,
                          score: 20,
                          group_count: 1,
                          avg_times_per_group: 1.0,
                          avg_group_score: 1.0,
                          percentage_of_total_score: 1
                        },
                        {
                          id: 2,
                          name: "signed_up",
                          user_count: 0,
                          count: 0,
                          avg_times_per_user: 0.0,
                          avg_user_score: 0.0,
                          weight: 5,
                          score: 0.0,
                          group_count: 0,
                          avg_times_per_group: 0.0,
                          avg_group_score: 0.0,
                          percentage_of_total_score: 0.0
                        }
                      ]
                    end
                  end
                end
              end
            end
          end
        end
      end
    end

    describe "#events_search" do
      let(:query) { "" }
      let(:lookback) { 7 }
      let(:limit) { 10 }

      subject do
        factory.events(
          profile_id: profile.id,
          matches: query,
          lookback: lookback,
          timezone: "UTC",
          include: {
            id: true,
            name: true,
            count: true,
            user_count: true
          },
          order_by: "user_count",
          limit: limit
        ).map(&:symbolize_keys)
      end

      context "when there are no events" do
        it_behaves_like :no_results
      end

      context "when there are events" do
        before do
          fixtures.event(:page_view, id = 1)
          fixtures.event(:signed_up, id = 2)
        end

        context "when there are no users" do
          it "is a list of events" do
            expect(subject).to eq [
              {
                id: 1,
                name: "page_view",
                count: 0,
                user_count: 0
              },
              {
                id: 2,
                name: "signed_up",
                count: 0,
                user_count: 0
              }
            ]
          end

          context "when limiting results" do
            let(:limit) { 1 }

            it "is a list of events" do
              expect(subject).to eq [
                {
                  id: 1,
                  name: "page_view",
                  count: 0,
                  user_count: 0
                }
              ]
            end
          end
        end

        context "when there are users" do
          let!(:user1) do
            fixtures
              .user("1234")
              .events_by_day(
                signed_up: [
                  0,
                  -1,
                  -3,
                  -7,
                  -8 # outside the lookback is not included
                ]
              )
          end

          let!(:user2) do
            fixtures
              .user("5678")
              .events_by_day(
                page_view: -3,
                signed_up: [-1, -2]
              )
          end

          context "when the users are not part of the profile" do
            it "is a list of events with zero counts" do
            end
          end

          context "when the users are part of the profile" do
            before do
              user1.profiles(profile)
              user2.profiles(profile)
            end

            it "is a list of events" do
              expect(subject).to eq [
                {
                  id: 2,
                  name: "signed_up",
                  count: 6,
                  user_count: 2
                },
                {
                  id: 1,
                  name: "page_view",
                  count: 1,
                  user_count: 1
                }
              ]
            end

            context "when a user is blacklisted" do
              before { user1.blacklist }

              it "is omitted from results" do
                expect(subject).to eq [
                  {
                    id: 1,
                    name: "page_view",
                    count: 1,
                    user_count: 1
                  },
                  {
                    id: 2,
                    name: "signed_up",
                    count: 2,
                    user_count: 1
                  }
                ]
              end
            end

            context "when a user is part of a blacklisted group" do
              before { fixtures.group("acme").users(user1).blacklist }

              it "is omitted from results" do
                expect(subject).to eq [
                  {
                    id: 1,
                    name: "page_view",
                    count: 1,
                    user_count: 1
                  },
                  {
                    id: 2,
                    name: "signed_up",
                    count: 2,
                    user_count: 1
                  }
                ]
              end
            end

            context "when querying by event name" do
              let(:query) { "VIEW" }

              it "is a list of matching events" do
                expect(subject).to eq [
                  {
                    id: 1,
                    name: "page_view",
                    count: 1,
                    user_count: 1
                  }
                ]
              end
            end
          end
        end
      end
    end

    describe "#event_breakdown_for_user" do
      let!(:page_view) { fixtures.event(:page_view, id = 1) }
      let!(:ran_report) { fixtures.event(:ran_report, id = 2) }
      let!(:signed_up) { fixtures.event(:signed_up, id = 3) }

      let(:options) { {} }

      subject do
        factory.events(
          profile_id: profile.id,
          user_id: user.id,
          lookback: lookback,
          timezone: "UTC",
          nonzero_count_only: true,
          include: {
            id: true,
            name: true,
            weight: true,
            count: true,
            score: true,
            percentage_of_total_score: true
          },
          order_by: options[:by] || "score",
          desc: options[:order].nil? || options[:order].casecmp("desc").zero?,
          **options
        ).map(&:symbolize_keys)
      end

      context "when there is no lookback" do
        let(:lookback) { -1 }

        context "when the user does not exist" do
          let(:user) { double(:user, id: 1) }

          it_behaves_like :no_results
        end

        context "when the user exists" do
          let(:user) { fixtures.user("12345").profiles(profile) }

          context "when the user has not done any events" do
            it_behaves_like :no_results
          end

          context "when the user has done events" do
            before { user.events_all_time(page_view: 30, signed_up: 10, ran_report: 20) }

            context "when the events are not part of the scoring profile" do
              it "is a breakdown where the scores are all zero" do
                expect(subject).to eq [
                  {
                    id: page_view.id,
                    name: page_view.name,
                    weight: 0.0,
                    count: 30,
                    score: 0.0,
                    percentage_of_total_score: 0.0
                  },
                  {
                    id: ran_report.id,
                    name: ran_report.name,
                    weight: 0.0,
                    count: 20,
                    score: 0.0,
                    percentage_of_total_score: 0.0
                  },
                  {
                    id: signed_up.id,
                    name: signed_up.name,
                    weight: 0.0,
                    count: 10,
                    score: 0.0,
                    percentage_of_total_score: 0.0
                  }
                ]
              end
            end

            context "when some events are part of the scoring profile" do
              before { profile.weights(signed_up: 4, ran_report: 6) }

              let(:ran_report_row) do
                {
                  id: ran_report.id,
                  name: ran_report.name,
                  weight: 6.0,
                  count: 20,
                  score: 120.0,
                  percentage_of_total_score: 0.75
                }
              end

              let(:signed_up_row) do
                {
                  id: signed_up.id,
                  name: signed_up.name,
                  weight: 4.0,
                  count: 10,
                  score: 40.0,
                  percentage_of_total_score: 0.25
                }
              end

              let(:page_view_row) do
                {
                  id: page_view.id,
                  name: page_view.name,
                  weight: 0.0,
                  count: 30,
                  score: 0.0,
                  percentage_of_total_score: 0.0
                }
              end

              it "is a breakdown of events for the user, ordered by score desc" do
                expect(subject).to eq [ran_report_row, signed_up_row, page_view_row]
              end

              context "when limiting results" do
                let(:options) { { limit: 2 } }

                it "is the expected subset of rows" do
                  expect(subject).to eq [ran_report_row, signed_up_row]
                end
              end

              context "when paginating results" do
                let(:options) { { limit: 2, offset: 1 } }

                it "is the expected subset of rows" do
                  expect(subject).to eq [signed_up_row, page_view_row]
                end
              end

              context "when sorting by name" do
                let(:options) { { by: "name" } }

                it "sorts by name desc" do
                  expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
                end
              end

              context "when sorting by name desc" do
                let(:options) { { by: "name", order: "DESC" } }

                it "sorts by name desc" do
                  expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
                end
              end

              context "when sorting by name asc" do
                let(:options) { { by: "name", order: "ASC" } }

                it "sorts by name asc" do
                  expect(subject).to eq [page_view_row, ran_report_row, signed_up_row]
                end
              end
            end
          end
        end
      end

      context "when looking at today only" do
        let(:lookback) { 0 }

        context "when the user does not exist" do
          let(:user) { double(:user, id: 1) }

          it_behaves_like :no_results
        end

        context "when the user exists" do
          let(:user) { fixtures.user("12345").profiles(profile) }

          context "when the user has not done any events" do
            it_behaves_like :no_results
          end

          context "when the user has done events" do
            before { user.events_by_day(page_view: [0, 0, 0], signed_up: [0], ran_report: [0, 0]) }

            context "when the events are not part of the scoring profile" do
              it "is a breakdown where the scores are all zero" do
                expect(subject).to eq [
                  {
                    id: page_view.id,
                    name: page_view.name,
                    weight: 0.0,
                    count: 3,
                    score: 0.0,
                    percentage_of_total_score: 0.0
                  },
                  {
                    id: ran_report.id,
                    name: ran_report.name,
                    weight: 0.0,
                    count: 2,
                    score: 0.0,
                    percentage_of_total_score: 0.0
                  },
                  {
                    id: signed_up.id,
                    name: signed_up.name,
                    weight: 0.0,
                    count: 1,
                    score: 0.0,
                    percentage_of_total_score: 0.0
                  }
                ]
              end
            end

            context "when some events are part of the scoring profile" do
              before { profile.weights(signed_up: 4, ran_report: 6) }

              let(:ran_report_row) do
                {
                  id: ran_report.id,
                  name: ran_report.name,
                  weight: 6.0,
                  count: 2,
                  score: 12.0,
                  percentage_of_total_score: 0.75
                }
              end

              let(:signed_up_row) do
                {
                  id: signed_up.id,
                  name: signed_up.name,
                  weight: 4.0,
                  count: 1,
                  score: 4.0,
                  percentage_of_total_score: 0.25
                }
              end

              let(:page_view_row) do
                {
                  id: page_view.id,
                  name: page_view.name,
                  weight: 0.0,
                  count: 3,
                  score: 0.0,
                  percentage_of_total_score: 0.0
                }
              end

              it "is a breakdown of events for the user, ordered by score desc" do
                expect(subject).to eq [ran_report_row, signed_up_row, page_view_row]
              end

              context "when limiting results" do
                let(:options) { { limit: 2 } }

                it "is the expected subset of rows" do
                  expect(subject).to eq [ran_report_row, signed_up_row]
                end
              end

              context "when paginating results" do
                let(:options) { { limit: 2, offset: 1 } }

                it "is the expected subset of rows" do
                  expect(subject).to eq [signed_up_row, page_view_row]
                end
              end

              context "when sorting by name" do
                let(:options) { { by: "name" } }

                it "sorts by name desc" do
                  expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
                end
              end

              context "when sorting by name desc" do
                let(:options) { { by: "name", order: "DESC" } }

                it "sorts by name desc" do
                  expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
                end
              end

              context "when sorting by name asc" do
                let(:options) { { by: "name", order: "ASC" } }

                it "sorts by name asc" do
                  expect(subject).to eq [page_view_row, ran_report_row, signed_up_row]
                end
              end
            end
          end
        end
      end

      context "when looking at the past week only" do
        let(:lookback) { 7 }

        context "when the user does not exist" do
          let(:user) { double(:user, id: 1) }

          it_behaves_like :no_results
        end

        context "when the user exists" do
          let(:user) { fixtures.user("12345").profiles(profile) }

          context "when the user has not done any events" do
            it_behaves_like :no_results
          end

          context "when the user has done events" do
            before do
              user.events_by_day(
                page_view: [
                  0, # included
                  -1, # included
                  -3, # included
                  -7, # included
                  -8 # events past the lookback are not included
                ],
                signed_up: [0, -1, -30],
                ran_report: [0, -1, -7, -30]
              )
            end

            context "when the events are not part of the scoring profile" do
              it "is a breakdown where the scores are all zero" do
                expect(subject).to eq [
                  {
                    id: page_view.id,
                    name: page_view.name,
                    weight: 0.0,
                    count: 4,
                    score: 0.0,
                    percentage_of_total_score: 0.0
                  },
                  {
                    id: ran_report.id,
                    name: ran_report.name,
                    weight: 0.0,
                    count: 3,
                    score: 0.0,
                    percentage_of_total_score: 0.0
                  },
                  {
                    id: signed_up.id,
                    name: signed_up.name,
                    weight: 0.0,
                    count: 2,
                    score: 0.0,
                    percentage_of_total_score: 0.0
                  }
                ]
              end
            end

            context "when some events are part of the scoring profile" do
              before { profile.weights(signed_up: 4, ran_report: 6) }

              let(:ran_report_row) do
                {
                  id: ran_report.id,
                  name: ran_report.name,
                  weight: 6.0,
                  count: 3,
                  score: 18.0,
                  percentage_of_total_score: 18.0 / 26.0
                }
              end

              let(:signed_up_row) do
                {
                  id: signed_up.id,
                  name: signed_up.name,
                  weight: 4.0,
                  count: 2,
                  score: 8.0,
                  percentage_of_total_score: 8.0 / 26.0
                }
              end

              let(:page_view_row) do
                {
                  id: page_view.id,
                  name: page_view.name,
                  weight: 0.0,
                  count: 4,
                  score: 0.0,
                  percentage_of_total_score: 0.0
                }
              end

              it "is a breakdown of events for the user, ordered by score desc" do
                expect(subject).to eq [ran_report_row, signed_up_row, page_view_row]
              end

              context "when limiting results" do
                let(:options) { { limit: 2 } }

                it "is the expected subset of rows" do
                  expect(subject).to eq [ran_report_row, signed_up_row]
                end
              end

              context "when paginating results" do
                let(:options) { { limit: 2, offset: 1 } }

                it "is the expected subset of rows" do
                  expect(subject).to eq [signed_up_row, page_view_row]
                end
              end

              context "when sorting by name" do
                let(:options) { { by: "name" } }

                it "sorts by name desc" do
                  expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
                end
              end

              context "when sorting by name desc" do
                let(:options) { { by: "name", order: "DESC" } }

                it "sorts by name desc" do
                  expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
                end
              end

              context "when sorting by name asc" do
                let(:options) { { by: "name", order: "ASC" } }

                it "sorts by name asc" do
                  expect(subject).to eq [page_view_row, ran_report_row, signed_up_row]
                end
              end
            end
          end
        end
      end
    end

    describe "#events" do
      subject do
        factory.events(
          include: {
            id: true,
            name: true,
          }
        ).map(&:symbolize_keys)
      end

      context "when there are no events" do
        it_behaves_like :no_results
      end

      context "when there are events" do
        before do
          fixtures.event(:page_view, id = 1)
          fixtures.event(:signed_up, id = 2)
        end

        it "is a list of events" do
          expect(subject).to eq [
            { id: 1, name: "page_view" },
            { id: 2, name: "signed_up" }
          ]
        end
      end
    end
  end

  describe "querying the adoption rate of events" do
    let(:group) { fixtures.group("Acme") }
    let(:include_params) { { id: true } }
    let(:lookback) { 3 }
    let(:page_view) { fixtures.event(:page_view) }
    let(:sign_up) { fixtures.event(:sign_up) }

    subject do
      factory.events(
        include: include_params,
        lookback: lookback,
        profile_id: profile.id
      ).all.map(&:symbolize_keys)
    end

    describe "with users who did different events" do
      before do
        fixtures.user("1234").profiles(profile).group(group).tap do |user|
          user.events_by_day(page_view: [-1], sign_up: [-4])
          user.events_all_time(page_view: 1, sign_up: 1)
        end

        fixtures.user("5678").profiles(profile).tap do |user|
          user.events_by_day(sign_up: [-3])
          user.events_all_time(sign_up: 1)
        end
      end

      describe "user_adoption_rate" do
        let(:include_params) do
          {
            id: true,
            user_adoption_rate: true
          }
        end

        it "returns an Integer for the adoption_rate" do
          should match(
            a_hash_including(user_adoption_rate: 50, id: page_view.id)
          )
        end

        describe "with a lookback value of -1 to represent 'ever'" do
          let(:lookback) { -1 }

          it { should match(a_hash_including(user_adoption_rate: 100, id: sign_up.id)) }
        end
      end

      describe "group_adoption_rate" do
        let(:include_params) do
          {
            id: true,
            group_adoption_rate: true
          }
        end

        it "returns an Integer for the group_adoption_rate" do
          should match(
            a_hash_including(group_adoption_rate: 100, id: page_view.id)
          )
        end

        describe "with a lookback value of -1 to represent 'ever'" do
          let(:lookback) { -1 }

          it { should match(a_hash_including(group_adoption_rate: 100, id: sign_up.id)) }
        end
      end

      describe "user_adoption_rate_growth" do
        let(:include_params) do
          { id: true, user_adoption_rate_growth: true }
        end

        it "returns the correct growth rate" do
          should match(
            a_hash_including(user_adoption_rate_growth: -50, id: sign_up.id)
          )
        end

        describe "with a lookback value of -1 to represent 'ever'" do
          let(:lookback) { -1 }

          it { should match(a_hash_including(user_adoption_rate_growth: 0, id: sign_up.id)) }
        end
      end

      describe "group_adoption_rate_growth" do
        let(:include_params) do
          { id: true, group_adoption_rate_growth: true }
        end

        it "returns the correct growth rate" do
          should match(
            a_hash_including(group_adoption_rate_growth: -100, id: sign_up.id)
          )
        end

        describe "with a lookback value of -1 to represent 'ever'" do
          let(:lookback) { -1 }

          it { should match(a_hash_including(group_adoption_rate_growth: 0, id: sign_up.id)) }
        end
      end
    end
  end
end
