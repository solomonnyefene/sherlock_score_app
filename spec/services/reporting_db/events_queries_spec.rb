require 'rails_helper'

RSpec.describe ReportingDB::EventsQueries do
  let(:profile) { fixtures.profile(1) }

  describe '#count_events' do
    subject { db.count_events }

    context 'when there are no events' do
      it 'is zero' do
        expect(subject).to eq 0
      end
    end

    context 'when there are events' do
      before do
        fixtures.event(:page_view)
        fixtures.event(:signed_up)
        fixtures.event(:ran_report)
      end

      it 'is the number of events' do
        expect(subject).to eq 3
      end
    end
  end

  describe '#find_event' do
    let(:lookback) { 7 }

    subject { db.find_event(event.id, profile_id: profile.id, lookback: lookback).try(&:symbolize_keys) }

    context 'when the event does not exist' do
      let(:event) { double(:event, id: 1) }

      it 'is nil' do
        expect(subject).to be_nil
      end
    end

    context 'when the event exists' do
      let!(:event) { fixtures.event(:page_view, id = 1) }

      context 'when there are no users' do
        it 'is event details' do
          expect(subject).to eq(
            id: 1,
            name: 'page_view',
            total_users: 0,
            total_events: 0,
            avg_times_per_user: 0.0,
            avg_score: 0.0,
            total_score: 0
          )
        end
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123') }
        let!(:user2) { fixtures.user('456') }
        let!(:user3) { fixtures.user('789') }

        context 'when the users are inactive' do
          it 'is event details' do
            expect(subject).to eq(
              id: 1,
              name: 'page_view',
              total_users: 0,
              total_events: 0,
              avg_times_per_user: 0.0,
              avg_score: 0.0,
              total_score: 0
            )
          end
        end

        context 'when the users are active' do
          before do
            user1
              .events_by_day(page_view: [0, -1, -2, -3, -7, -8])
              .events_all_time(page_view: 6)
              .score(profile, score: 1.0)

            user2
              .events_by_day(page_view: [0])
              .events_all_time(page_view: 1)
              .score(profile, score: 0.5)

            user3
              .events_all_time(page_view: 2)
              .score(profile, score: 0.0)
          end

          context 'when the users are not part of the profile' do
            it 'is event details' do
              expect(subject).to eq(
                id: 1,
                name: 'page_view',
                total_users: 0,
                total_events: 0,
                avg_times_per_user: 0.0,
                avg_score: 0.0,
                total_score: 0
              )
            end
          end

          context 'when the users are part of the profile' do
            before do
              user1.profiles(profile)
              user2.profiles(profile)
              user3.profiles(profile)
            end

            context 'when the lookback is one week' do
              it 'is event details' do
                expect(subject).to eq(
                  id: 1,
                  name: 'page_view',
                  total_users: 1,
                  total_events: 4,
                  avg_times_per_user: 4.0,
                  avg_score: 1.0,
                  total_score: 0
                )
              end

              context 'when the event is part of the scoring profile' do
                before { fixtures.profile(profile).weights(page_view: 10) }

                it 'includes the total score' do
                  expect(subject).to eq(
                    id: 1,
                    name: 'page_view',
                    total_users: 1,
                    total_events: 4,
                    avg_times_per_user: 4.0,
                    avg_score: 1.0,
                    total_score: 40
                  )
                end
              end

              context 'when the lookback is today' do
                let(:lookback) { 0 }

                it 'is event details' do
                  expect(subject).to eq(
                    id: 1,
                    name: 'page_view',
                    total_users: 2,
                    total_events: 2,
                    avg_times_per_user: 1.0,
                    avg_score: 0.75,
                    total_score: 0
                  )
                end

                context 'when a user is blacklisted' do
                  before { user1.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq(
                      id: 1,
                      name: 'page_view',
                      total_users: 1,
                      total_events: 1,
                      avg_times_per_user: 1.0,
                      avg_score: 0.5,
                      total_score: 0
                    )
                  end
                end

                context 'when a user is part of a blacklisted group' do
                  before { fixtures.group('acme').users(user1).blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq(
                      id: 1,
                      name: 'page_view',
                      total_users: 1,
                      total_events: 1,
                      avg_times_per_user: 1.0,
                      avg_score: 0.5,
                      total_score: 0
                    )
                  end
                end
              end

              context 'when the lookback is unlimited' do
                let(:lookback) { -1 }

                it 'is event details' do
                  expect(subject).to eq(
                    id: 1,
                    name: 'page_view',
                    total_users: 3,
                    total_events: 9,
                    avg_times_per_user: 3.0,
                    avg_score: 0.5,
                    total_score: 0
                  )
                end
              end
            end
          end
        end
      end
    end
  end

  describe '#over_time_for_event' do
    subject { db.over_time_for_event(event_id: event.id, profile_id: profile.id).map(&:symbolize_keys) }

    context 'when the event does not exist' do
      let(:event) { double(:event, id: 1) }

      it_behaves_like :no_results
    end

    context 'when the event exists' do
      let(:event) { fixtures.event(:page_view) }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are active users' do
        let!(:user1) do
          fixtures
            .user('123')
            .events_by_day(page_view: [0, -1, -2, -3, -4, -5, -6, -7, -8])
        end

        let!(:user2) do
          fixtures
            .user('456')
            .events_by_day(page_view: -8)
        end

        let!(:user3) do
          fixtures
            .user('789')
            .events_by_day(page_view: 0)
        end

        let!(:user4) do
          fixtures
            .user('000')
            .events_by_day(page_view: [0, -1, -7, -8, -30])
        end

        context 'when the users are not part of the profile' do
          it_behaves_like :no_results
        end

        context 'when some users are part of the profile' do
          before do
            user1.profiles(profile)
            user2.profiles(profile)
            user3.profiles(profile)
          end

          it 'is a summary of users and event counts by week' do
            expect(subject).to eq [
              {weeks_ago: 1, person_count: 2, event_count: 2},
              {weeks_ago: 0, person_count: 1, event_count: 7}
            ]
          end
        end
      end
    end
  end

  describe '#events_search' do
    let(:query) { '' }
    let(:lookback) { 7 }
    let(:limit) { 10 }

    subject { db.events_search(query, profile.id, lookback, limit: limit).map(&:symbolize_keys) }

    context 'when there are no events' do
      it_behaves_like :no_results
    end

    context 'when there are events' do
      before do
        fixtures.event(:page_view, id = 1)
        fixtures.event(:signed_up, id = 2)
      end

      context 'when there are no users' do
        it 'is a list of events' do
          expect(subject).to eq [
            {
              id: 1,
              name: 'page_view',
              total_events: 0,
              users: 0
            },
            {
              id: 2,
              name: 'signed_up',
              total_events: 0,
              users: 0
            }
          ]
        end

        context 'when limiting results' do
          let(:limit) { 1 }

          it 'is a list of events' do
            expect(subject).to eq [
              {
                id: 1,
                name: 'page_view',
                total_events: 0,
                users: 0
              }
            ]
          end
        end
      end

      context 'when there are users' do
        let!(:user1) do
          fixtures
            .user('1234')
            .events_by_day(
              signed_up: [
                0, # today is not included
                -1,
                -3,
                -7,
                -8 # outside the lookback is not included
              ]
            )
        end

        let!(:user2) do
          fixtures
            .user('5678')
            .events_by_day(
              page_view: -3,
              signed_up: [-1, -2]
            )
        end

        context 'when the users are not part of the profile' do
          it 'is a list of events with zero counts' do

          end
        end

        context 'when the users are part of the profile' do
          before do
            user1.profiles(profile)
            user2.profiles(profile)
          end

          it 'is a list of events' do
            expect(subject).to eq [
              {
                id: 2,
                name: 'signed_up',
                total_events: 5,
                users: 2
              },
              {
                id: 1,
                name: 'page_view',
                total_events: 1,
                users: 1
              }
            ]
          end

          context 'when a user is blacklisted' do
            before { user1.blacklist }

            it 'is omitted from results' do
              expect(subject).to eq [
                {
                  id: 1,
                  name: 'page_view',
                  total_events: 1,
                  users: 1
                },
                {
                  id: 2,
                  name: 'signed_up',
                  total_events: 2,
                  users: 1
                }
              ]
            end
          end

          context 'when a user is part of a blacklisted group' do
            before { fixtures.group('acme').users(user1).blacklist }

            it 'is omitted from results' do
              expect(subject).to eq [
                {
                  id: 1,
                  name: 'page_view',
                  total_events: 1,
                  users: 1
                },
                {
                  id: 2,
                  name: 'signed_up',
                  total_events: 2,
                  users: 1
                }
              ]
            end
          end

          context 'when querying by event name' do
            let(:query) { 'VIEW' }

            it 'is a list of matching events' do
              expect(subject).to eq [
                {
                  id: 1,
                  name: 'page_view',
                  total_events: 1,
                  users: 1
                }
              ]
            end
          end
        end
      end
    end
  end

  describe '#events_by_type' do
    let(:events) { :all }
    let(:lookback) { 7 }
    let(:options) { {} }

    subject { db.events_by_type(events, profile_id: profile.id, lookback: lookback, **options).map(&:symbolize_keys) }

    context 'when there are no events' do
      it_behaves_like :no_results
    end

    context 'when events exists' do
      let!(:page_view) { fixtures.event(:page_view, id = 1) }
      let!(:signed_up) { fixtures.event(:signed_up, id = 2) }
      let!(:ran_report) { fixtures.event(:ran_report, id = 3) }

      context 'when there are no users' do
        it 'is a list of events' do
          expect(subject).to eq [
            {
              id: 1,
              name: 'page_view',
              total_users: 0,
              total_events: 0,
              avg_times_per_user: 0.0,
              avg_score: 0.0,
              weight: nil,
              total_score: 0,
              total_groups: 0,
              percentage_of_total_score: 0.0
            },
            {
              id: 2,
              name: 'signed_up',
              total_users: 0,
              total_events: 0,
              avg_times_per_user: 0.0,
              avg_score: 0.0,
              weight: nil,
              total_score: 0,
              total_groups: 0,
              percentage_of_total_score: 0.0
            },
            {
              id: 3,
              name: 'ran_report',
              total_users: 0,
              total_events: 0,
              avg_times_per_user: 0.0,
              avg_score: 0.0,
              weight: nil,
              total_score: 0,
              total_groups: 0,
              percentage_of_total_score: 0.0
            }
          ]
        end
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123') }
        let!(:user2) { fixtures.user('456') }
        let!(:user3) { fixtures.user('789') }
        let!(:user4) { fixtures.user('000') }

        context 'when the users are inactive' do
          it 'is a list of events' do
            expect(subject).to eq [
              {
                id: 1,
                name: 'page_view',
                total_users: 0,
                total_events: 0,
                avg_times_per_user: 0.0,
                avg_score: 0.0,
                weight: nil,
                total_score: 0,
                total_groups: 0,
                percentage_of_total_score: 0.0
              },
              {
                id: 2,
                name: 'signed_up',
                total_users: 0,
                total_events: 0,
                avg_times_per_user: 0.0,
                avg_score: 0.0,
                weight: nil,
                total_score: 0,
                total_groups: 0,
                percentage_of_total_score: 0.0
              },
              {
                id: 3,
                name: 'ran_report',
                total_users: 0,
                total_events: 0,
                avg_times_per_user: 0.0,
                avg_score: 0.0,
                weight: nil,
                total_score: 0,
                total_groups: 0,
                percentage_of_total_score: 0.0
              }
            ]
          end
        end

        context 'when the users are active' do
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
              .score(profile, score: 1.0)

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
              .score(profile, score: 0.5)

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
              .score(profile, score: 0.0)

            user4
              .events_all_time(page_view: 100, ran_report: 100)

            profile.weights(ran_report: 20, signed_up: 5)

            fixtures.group('acme').users(user1)
            fixtures.group('xyz').users(user3, user4)
          end

          context 'when the users are not part of the profile' do
            it 'is a list of events' do
              expect(subject).to eq [
                {
                  id: 1,
                  name: 'page_view',
                  total_users: 0,
                  total_events: 0,
                  avg_times_per_user: 0.0,
                  avg_score: 0.0,
                  weight: nil,
                  total_score: 0,
                  total_groups: 0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: 2,
                  name: 'signed_up',
                  total_users: 0,
                  total_events: 0,
                  avg_times_per_user: 0.0,
                  avg_score: 0.0,
                  weight: 5,
                  total_score: 0,
                  total_groups: 0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: 3,
                  name: 'ran_report',
                  total_users: 0,
                  total_events: 0,
                  avg_times_per_user: 0.0,
                  avg_score: 0.0,
                  weight: 20,
                  total_score: 0,
                  total_groups: 0,
                  percentage_of_total_score: 0.0
                }
              ]
            end
          end

          context 'when the users are part of the profile' do
            before do
              user1.profiles(profile)
              user2.profiles(profile)
              user3.profiles(profile)
              # user4 is not part of the profile
            end

            context 'when the lookback is one week' do
              it 'is a list of events' do
                expect(subject).to eq [
                  {
                    id: 3,
                    name: 'ran_report',
                    total_users: 3,
                    total_events: 6,
                    avg_times_per_user: 2.0,
                    avg_score: 0.5,
                    weight: 20,
                    total_score: 120,
                    total_groups: 2,
                    percentage_of_total_score: 1.0
                  },
                  {
                    id: 1,
                    name: 'page_view',
                    total_users: 1,
                    total_events: 4,
                    avg_times_per_user: 4.0,
                    avg_score: 1.0,
                    weight: nil,
                    total_score: 0,
                    total_groups: 1,
                    percentage_of_total_score: 0.0
                  },
                  {
                    id: 2,
                    name: 'signed_up',
                    total_users: 0,
                    total_events: 0,
                    avg_times_per_user: 0.0,
                    avg_score: 0.0,
                    weight: 5,
                    total_score: 0,
                    total_groups: 0,
                    percentage_of_total_score: 0.0
                  }
                ]
              end

              context 'when the lookback is today' do
                let(:lookback) { 0 }

                it 'is a list of events' do
                  expect(subject).to eq [
                    {
                      id: 1,
                      name: 'page_view',
                      total_users: 2,
                      total_events: 2,
                      avg_times_per_user: 1.0,
                      avg_score: 0.75,
                      weight: nil,
                      total_score: 0,
                      total_groups: 1,
                      percentage_of_total_score: 0.0
                    },
                    {
                      id: 2,
                      name: 'signed_up',
                      total_users: 1,
                      total_events: 4,
                      avg_times_per_user: 4.0,
                      avg_score: 0.0,
                      weight: 5,
                      total_score: 20,
                      total_groups: 1,
                      percentage_of_total_score: 0.5
                    },
                    {
                      id: 3,
                      name: 'ran_report',
                      total_users: 1,
                      total_events: 1,
                      avg_times_per_user: 1.0,
                      avg_score: 0.5,
                      weight: 20,
                      total_score: 20,
                      total_groups: 0,
                      percentage_of_total_score: 0.5
                    }
                  ]
                end

                context 'when paginating results' do
                  let(:options) { {limit: limit, offset: offset} }

                  let(:limit) { 2 }

                  context 'when starting at zero' do
                    let(:offset) { 0 }

                    it 'is a list of events' do
                      expect(subject).to eq [
                        {
                          id: 1,
                          name: 'page_view',
                          total_users: 2,
                          total_events: 2,
                          avg_times_per_user: 1.0,
                          avg_score: 0.75,
                          weight: nil,
                          total_score: 0,
                          total_groups: 1,
                          percentage_of_total_score: 0.0
                        },
                        {
                          id: 2,
                          name: 'signed_up',
                          total_users: 1,
                          total_events: 4,
                          avg_times_per_user: 4.0,
                          avg_score: 0.0,
                          weight: 5,
                          total_score: 20,
                          total_groups: 1,
                          percentage_of_total_score: 0.5
                        }
                      ]
                    end
                  end

                  context 'when starting at one' do
                    let(:offset) { 1 }

                    it 'is a list of events' do
                      expect(subject).to eq [
                        {
                          id: 2,
                          name: 'signed_up',
                          total_users: 1,
                          total_events: 4,
                          avg_times_per_user: 4.0,
                          avg_score: 0.0,
                          weight: 5,
                          total_score: 20,
                          total_groups: 1,
                          percentage_of_total_score: 0.5
                        },
                        {
                          id: 3,
                          name: 'ran_report',
                          total_users: 1,
                          total_events: 1,
                          avg_times_per_user: 1.0,
                          avg_score: 0.5,
                          weight: 20,
                          total_score: 20,
                          total_groups: 0,
                          percentage_of_total_score: 0.5
                        }
                      ]
                    end
                  end
                end

                context 'when sorting by a custom column' do
                  let(:options) { {by: by, order: order} }

                  context 'when sorting by name' do
                    let(:by) { 'name' }

                    context 'when sorting in ascending order' do
                      let(:order) { 'ASC' }

                      it 'is a list of events in sorted order' do
                        expect(subject).to eq [
                          {
                            id: 1,
                            name: 'page_view',
                            total_users: 2,
                            total_events: 2,
                            avg_times_per_user: 1.0,
                            avg_score: 0.75,
                            weight: nil,
                            total_score: 0,
                            total_groups: 1,
                            percentage_of_total_score: 0.0
                          },
                          {
                            id: 3,
                            name: 'ran_report',
                            total_users: 1,
                            total_events: 1,
                            avg_times_per_user: 1.0,
                            avg_score: 0.5,
                            weight: 20,
                            total_score: 20,
                            total_groups: 0,
                            percentage_of_total_score: 0.5
                          },
                          {
                            id: 2,
                            name: 'signed_up',
                            total_users: 1,
                            total_events: 4,
                            avg_times_per_user: 4.0,
                            avg_score: 0.0,
                            weight: 5,
                            total_score: 20,
                            total_groups: 1,
                            percentage_of_total_score: 0.5
                          }
                        ]
                      end
                    end

                    context 'when sorting in descending order' do
                      let(:order) { 'DESC' }

                      it 'is a list of events in sorted order' do
                        expect(subject).to eq [
                          {
                            id: 2,
                            name: 'signed_up',
                            total_users: 1,
                            total_events: 4,
                            avg_times_per_user: 4.0,
                            avg_score: 0.0,
                            weight: 5,
                            total_score: 20,
                            total_groups: 1,
                            percentage_of_total_score: 0.5
                          },
                          {
                            id: 3,
                            name: 'ran_report',
                            total_users: 1,
                            total_events: 1,
                            avg_times_per_user: 1.0,
                            avg_score: 0.5,
                            weight: 20,
                            total_score: 20,
                            total_groups: 0,
                            percentage_of_total_score: 0.5
                          },
                          {
                            id: 1,
                            name: 'page_view',
                            total_users: 2,
                            total_events: 2,
                            avg_times_per_user: 1.0,
                            avg_score: 0.75,
                            weight: nil,
                            total_score: 0,
                            total_groups: 1,
                            percentage_of_total_score: 0.0
                          }
                        ]
                      end
                    end
                  end
                end

                context 'when only considering scored events' do
                  let(:events) { :scored }

                  it 'is a list of scored events' do
                    expect(subject).to eq [
                      {
                        id: 2,
                        name: 'signed_up',
                        total_users: 1,
                        total_events: 4,
                        avg_times_per_user: 4.0,
                        avg_score: 0.0,
                        weight: 5,
                        total_score: 20,
                        total_groups: 1,
                        percentage_of_total_score: 0.5
                      },
                      {
                        id: 3,
                        name: 'ran_report',
                        total_users: 1,
                        total_events: 1,
                        avg_times_per_user: 1.0,
                        avg_score: 0.5,
                        weight: 20,
                        total_score: 20,
                        total_groups: 0,
                        percentage_of_total_score: 0.5
                      }
                    ]
                  end
                end

                context 'when only considering unscored events' do
                  let(:events) { :nonscored }

                  it 'is a list of scored events' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: 'page_view',
                        total_users: 2,
                        total_events: 2,
                        avg_times_per_user: 1.0,
                        avg_score: 0.75,
                        weight: nil,
                        total_score: 0,
                        total_groups: 1,
                        percentage_of_total_score: 0.0
                      }
                    ]
                  end
                end

                context 'when a user is blacklisted' do
                  before { user2.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: 'page_view',
                        total_users: 1,
                        total_events: 1,
                        avg_times_per_user: 1.0,
                        avg_score: 1.0,
                        weight: nil,
                        total_score: 0,
                        total_groups: 1,
                        percentage_of_total_score: 0.0
                      },
                      {
                        id: 2,
                        name: 'signed_up',
                        total_users: 1,
                        total_events: 4,
                        avg_times_per_user: 4.0,
                        avg_score: 0.0,
                        weight: 5,
                        total_score: 20.0,
                        total_groups: 1,
                        percentage_of_total_score: 1.0
                      },
                      {
                        id: 3,
                        name: 'ran_report',
                        total_users: 0,
                        total_events: 0,
                        avg_times_per_user: 0.0,
                        avg_score: 0.0,
                        weight: 20,
                        total_score: 0,
                        total_groups: 0,
                        percentage_of_total_score: 0.0
                      }
                    ]
                  end
                end

                context 'when a user is part of a blacklisted group' do
                  before { fixtures.group('foobar').users(user2).blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: 'page_view',
                        total_users: 1,
                        total_events: 1,
                        avg_times_per_user: 1.0,
                        avg_score: 1.0,
                        weight: nil,
                        total_score: 0,
                        total_groups: 1,
                        percentage_of_total_score: 0.0
                      },
                      {
                        id: 2,
                        name: 'signed_up',
                        total_users: 1,
                        total_events: 4,
                        avg_times_per_user: 4.0,
                        avg_score: 0.0,
                        weight: 5,
                        total_score: 20.0,
                        total_groups: 1,
                        percentage_of_total_score: 1.0
                      },
                      {
                        id: 3,
                        name: 'ran_report',
                        total_users: 0,
                        total_events: 0,
                        avg_times_per_user: 0.0,
                        avg_score: 0.0,
                        weight: 20,
                        total_score: 0,
                        total_groups: 0,
                        percentage_of_total_score: 0.0
                      }
                    ]
                  end
                end
              end

              context 'when the lookback is unlimited' do
                let(:lookback) { -1 }

                it 'is a list of events' do
                  expect(subject).to eq [
                    {
                      id: 1,
                      name: 'page_view',
                      total_users: 3,
                      total_events: 9,
                      avg_times_per_user: 3.0,
                      avg_score: 0.5,
                      weight: nil,
                      total_score: 0,
                      total_groups: 2,
                      percentage_of_total_score: 0.0
                    },
                    {
                      id: 3,
                      name: 'ran_report',
                      total_users: 3,
                      total_events: 6,
                      avg_times_per_user: 2.0,
                      avg_score: 0.5,
                      weight: 20,
                      total_score: 120,
                      total_groups: 2,
                      percentage_of_total_score: 120.0/190.0
                    },
                    {
                      id: 2,
                      name: 'signed_up',
                      total_users: 2,
                      total_events: 14,
                      avg_times_per_user: 7.0,
                      avg_score: 0.25,
                      weight: 5,
                      total_score: 70,
                      total_groups: 1,
                      percentage_of_total_score: 70.0/190.0
                    }
                  ]
                end

                context 'when only considering active users' do
                  let(:options) { {active_users: true} }

                  # note: user3 is inactive (score == 0)

                  it 'is a list of events' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: 'page_view',
                        total_users: 2,
                        total_events: 7,
                        avg_times_per_user: 3.5,
                        avg_score: 0.75,
                        weight: nil,
                        total_score: 0,
                        total_groups: 1,
                        percentage_of_total_score: 0.0
                      },
                      {
                        id: 3,
                        name: 'ran_report',
                        total_users: 2,
                        total_events: 3,
                        avg_times_per_user: 1.5,
                        avg_score: 0.75,
                        weight: 20,
                        total_score: 60,
                        total_groups: 1,
                        percentage_of_total_score: 60.0/110.0
                      },
                      {
                        id: 2,
                        name: 'signed_up',
                        total_users: 1,
                        total_events: 10,
                        avg_times_per_user: 10.0,
                        avg_score: 0.5,
                        weight: 5,
                        total_score: 50,
                        total_groups: 0,
                        percentage_of_total_score: 50.0/110.0
                      }
                    ]
                  end
                end

                context 'when only considering users that belong to a user segment' do
                  before do
                    user1.segment(profile, 23)
                    user2.segment(profile, 23)
                  end

                  let(:options) { {user_segment: 23} }

                  it 'is a list of events' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: 'page_view',
                        total_users: 2,
                        total_events: 7,
                        avg_times_per_user: 3.5,
                        avg_score: 0.75,
                        weight: nil,
                        total_score: 0,
                        total_groups: 1,
                        percentage_of_total_score: 0.0
                      },
                      {
                        id: 3,
                        name: 'ran_report',
                        total_users: 2,
                        total_events: 3,
                        avg_times_per_user: 1.5,
                        avg_score: 0.75,
                        weight: 20,
                        total_score: 60,
                        total_groups: 1,
                        percentage_of_total_score: 60.0/110.0
                      },
                      {
                        id: 2,
                        name: 'signed_up',
                        total_users: 1,
                        total_events: 10,
                        avg_times_per_user: 10.0,
                        avg_score: 0.5,
                        weight: 5,
                        total_score: 50,
                        total_groups: 0,
                        percentage_of_total_score: 50.0/110.0
                      }
                    ]
                  end
                end

                context 'when only considering users that belong to a particular group' do
                  let(:options) { {group_id: fixtures.group('acme').id} }

                  # note: only user1 belongs to the group

                  let(:expected_results) do
                    [
                      {
                        id: 1,
                        name: 'page_view',
                        total_users: 1,
                        total_events: 6,
                        avg_times_per_user: 6.0,
                        avg_score: 1.0,
                        weight: nil,
                        total_score: 0,
                        total_groups: 1,
                        percentage_of_total_score: 0.0
                      },
                      {
                        id: 3,
                        name: 'ran_report',
                        total_users: 1,
                        total_events: 1,
                        avg_times_per_user: 1.0,
                        avg_score: 1.0,
                        weight: 20,
                        total_score: 20,
                        total_groups: 1,
                        percentage_of_total_score: 1.0
                      },
                      {
                        id: 2,
                        name: 'signed_up',
                        total_users: 0,
                        total_events: 0,
                        avg_times_per_user: 0.0,
                        avg_score: 0.0,
                        weight: 5,
                        total_score: 0,
                        total_groups: 0,
                        percentage_of_total_score: 0.0
                      }
                    ]
                  end

                  it 'is a list of events' do
                    expect(subject).to eq expected_results
                  end

                  context 'when the group is blacklisted' do
                    before { fixtures.group('acme').blacklist }

                    it 'is included in the calculations' do
                      expect(subject).to eq expected_results
                    end
                  end
                end

                context 'when only considering event occurrences from a particular user' do
                  let(:options) { {user_id: user1.id} }

                  let(:expected_results) do
                    [
                      {
                        id: 1,
                        name: 'page_view',
                        total_users: 1,
                        total_events: 6,
                        avg_times_per_user: 6.0,
                        avg_score: 1.0,
                        weight: nil,
                        total_score: 0,
                        total_groups: 1,
                        percentage_of_total_score: 0.0
                      },
                      {
                        id: 3,
                        name: 'ran_report',
                        total_users: 1,
                        total_events: 1,
                        avg_times_per_user: 1.0,
                        avg_score: 1.0,
                        weight: 20,
                        total_score: 20,
                        total_groups: 1,
                        percentage_of_total_score: 1.0
                      },
                      {
                        id: 2,
                        name: 'signed_up',
                        total_users: 0,
                        total_events: 0,
                        avg_times_per_user: 0.0,
                        avg_score: 0.0,
                        weight: 5,
                        total_score: 0,
                        total_groups: 0,
                        percentage_of_total_score: 0.0
                      }
                    ]
                  end

                  it 'is a list of events' do
                    expect(subject).to eq expected_results
                  end

                  context 'when the user is blacklisted' do
                    before { user1.blacklist }

                    it 'is included in calculations' do
                      expect(subject).to eq expected_results
                    end
                  end

                  context 'when the user is part of a blacklisted group' do
                    before { fixtures.group('acme').blacklist }

                    it 'is included in calculations' do
                      expect(subject).to eq expected_results
                    end
                  end
                end

                context 'when only considering groups that belong to a particular segment' do
                  let(:options) { {group_segment: 23} }

                  before { fixtures.group('acme').segment(profile, 23) }

                  it 'is a list of events' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: 'page_view',
                        total_users: 1,
                        total_events: 6,
                        avg_times_per_user: 6.0,
                        avg_score: 1.0,
                        weight: nil,
                        total_score: 0,
                        total_groups: 1,
                        percentage_of_total_score: 0.0
                      },
                      {
                        id: 3,
                        name: 'ran_report',
                        total_users: 1,
                        total_events: 1,
                        avg_times_per_user: 1.0,
                        avg_score: 1.0,
                        weight: 20,
                        total_score: 20,
                        total_groups: 1,
                        percentage_of_total_score: 1.0
                      },
                      {
                        id: 2,
                        name: 'signed_up',
                        total_users: 0,
                        total_events: 0,
                        avg_times_per_user: 0.0,
                        avg_score: 0.0,
                        weight: 5,
                        total_score: 0.0,
                        total_groups: 0,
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

  describe '#event_breakdown_for_user' do
    let(:page_view) { fixtures.event(:page_view) }
    let(:signed_up) { fixtures.event(:signed_up) }
    let(:ran_report) { fixtures.event(:ran_report) }

    let(:options) { {} }

    subject { db.event_breakdown_for_user(profile.id, user.id, lookback: lookback, **options).map(&:symbolize_keys) }

    context 'when there is no lookback' do
      let(:lookback) { -1 }

      context 'when the user does not exist' do
        let(:user) { double(:user, id: 1) }

        it_behaves_like :no_results
      end

      context 'when the user exists' do
        let(:user) { fixtures.user('12345').profiles(profile) }

        context 'when the user has not done any events' do
          it_behaves_like :no_results
        end

        context 'when the user has done events' do
          before { user.events_all_time(page_view: 30, signed_up: 10, ran_report: 20) }

          context 'when the events are not part of the scoring profile' do
            it 'is a breakdown where the scores are all zero' do
              expect(subject).to eq [
                {
                  id: page_view.id,
                  name: page_view.name,
                  weight: 0.0,
                  counts: 30,
                  event_score: 0.0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: ran_report.id,
                  name: ran_report.name,
                  weight: 0.0,
                  counts: 20,
                  event_score: 0.0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: signed_up.id,
                  name: signed_up.name,
                  weight: 0.0,
                  counts: 10,
                  event_score: 0.0,
                  percentage_of_total_score: 0.0
                }
              ]
            end
          end

          context 'when some events are part of the scoring profile' do
            before { profile.weights(signed_up: 4, ran_report: 6) }

            let(:ran_report_row) do
              {
                id: ran_report.id,
                name: ran_report.name,
                weight: 6.0,
                counts: 20,
                event_score: 120.0,
                percentage_of_total_score: 75.0
              }
            end

            let(:signed_up_row) do
              {
                id: signed_up.id,
                name: signed_up.name,
                weight: 4.0,
                counts: 10,
                event_score: 40.0,
                percentage_of_total_score: 25.0
              }
            end

            let(:page_view_row) do
              {
                id: page_view.id,
                name: page_view.name,
                weight: 0.0,
                counts: 30,
                event_score: 0.0,
                percentage_of_total_score: 0.0
              }
            end

            it 'is a breakdown of events for the user, ordered by score desc' do
              expect(subject).to eq [ran_report_row, signed_up_row, page_view_row]
            end

            context 'when limiting results' do
              let(:options) { {limit: 2} }

              it 'is the expected subset of rows' do
                expect(subject).to eq [ran_report_row, signed_up_row]
              end
            end

            context 'when paginating results' do
              let(:options) { {limit: 2, offset: 1} }

              it 'is the expected subset of rows' do
                expect(subject).to eq [signed_up_row, page_view_row]
              end
            end

            context 'when sorting by name' do
              let(:options) { {by: 'name'} }

              it 'sorts by name desc' do
                expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
              end
            end

            context 'when sorting by name desc' do
              let(:options) { {by: 'name', order: 'DESC'} }

              it 'sorts by name desc' do
                expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
              end
            end

            context 'when sorting by name asc' do
              let(:options) { {by: 'name', order: 'ASC'} }

              it 'sorts by name asc' do
                expect(subject).to eq [page_view_row, ran_report_row, signed_up_row]
              end
            end
          end
        end
      end
    end

    context 'when looking at today only' do
      let(:lookback) { 0 }

      context 'when the user does not exist' do
        let(:user) { double(:user, id: 1) }

        it_behaves_like :no_results
      end

      context 'when the user exists' do
        let(:user) { fixtures.user('12345').profiles(profile) }

        context 'when the user has not done any events' do
          it_behaves_like :no_results
        end

        context 'when the user has done events' do
          before { user.events_by_day(page_view: [0, 0, 0], signed_up: [0], ran_report: [0, 0]) }

          context 'when the events are not part of the scoring profile' do
            it 'is a breakdown where the scores are all zero' do
              expect(subject).to eq [
                {
                  id: page_view.id,
                  name: page_view.name,
                  weight: 0.0,
                  counts: 3,
                  event_score: 0.0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: ran_report.id,
                  name: ran_report.name,
                  weight: 0.0,
                  counts: 2,
                  event_score: 0.0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: signed_up.id,
                  name: signed_up.name,
                  weight: 0.0,
                  counts: 1,
                  event_score: 0.0,
                  percentage_of_total_score: 0.0
                }
              ]
            end
          end

          context 'when some events are part of the scoring profile' do
            before { profile.weights(signed_up: 4, ran_report: 6) }

            let(:ran_report_row) do
              {
                id: ran_report.id,
                name: ran_report.name,
                weight: 6.0,
                counts: 2,
                event_score: 12.0,
                percentage_of_total_score: 75.0
              }
            end

            let(:signed_up_row) do
              {
                id: signed_up.id,
                name: signed_up.name,
                weight: 4.0,
                counts: 1,
                event_score: 4.0,
                percentage_of_total_score: 25.0
              }
            end

            let(:page_view_row) do
              {
                id: page_view.id,
                name: page_view.name,
                weight: 0.0,
                counts: 3,
                event_score: 0.0,
                percentage_of_total_score: 0.0
              }
            end

            it 'is a breakdown of events for the user, ordered by score desc' do
              expect(subject).to eq [ran_report_row, signed_up_row, page_view_row]
            end

            context 'when limiting results' do
              let(:options) { {limit: 2} }

              it 'is the expected subset of rows' do
                expect(subject).to eq [ran_report_row, signed_up_row]
              end
            end

            context 'when paginating results' do
              let(:options) { {limit: 2, offset: 1} }

              it 'is the expected subset of rows' do
                expect(subject).to eq [signed_up_row, page_view_row]
              end
            end

            context 'when sorting by name' do
              let(:options) { {by: 'name'} }

              it 'sorts by name desc' do
                expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
              end
            end

            context 'when sorting by name desc' do
              let(:options) { {by: 'name', order: 'DESC'} }

              it 'sorts by name desc' do
                expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
              end
            end

            context 'when sorting by name asc' do
              let(:options) { {by: 'name', order: 'ASC'} }

              it 'sorts by name asc' do
                expect(subject).to eq [page_view_row, ran_report_row, signed_up_row]
              end
            end
          end
        end
      end
    end

    context 'when looking at the past week only' do
      let(:lookback) { 7 }

      context 'when the user does not exist' do
        let(:user) { double(:user, id: 1) }

        it_behaves_like :no_results
      end

      context 'when the user exists' do
        let(:user) { fixtures.user('12345').profiles(profile) }

        context 'when the user has not done any events' do
          it_behaves_like :no_results
        end

        context 'when the user has done events' do
          before do
            user.events_by_day(
              page_view: [
                           0, # events from today are not included
                           -1, # included
                           -3, # included
                           -7, # included
                           -8 # events past the lookback are not included
                         ],
              signed_up: [0, -1, -30],
              ran_report: [0, -1, -7, -30]
            )
          end

          context 'when the events are not part of the scoring profile' do
            it 'is a breakdown where the scores are all zero' do
              expect(subject).to eq [
                {
                  id: page_view.id,
                  name: page_view.name,
                  weight: 0.0,
                  counts: 3,
                  event_score: 0.0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: ran_report.id,
                  name: ran_report.name,
                  weight: 0.0,
                  counts: 2,
                  event_score: 0.0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: signed_up.id,
                  name: signed_up.name,
                  weight: 0.0,
                  counts: 1,
                  event_score: 0.0,
                  percentage_of_total_score: 0.0
                }
              ]
            end
          end

          context 'when some events are part of the scoring profile' do
            before { profile.weights(signed_up: 4, ran_report: 6) }

            let(:ran_report_row) do
              {
                id: ran_report.id,
                name: ran_report.name,
                weight: 6.0,
                counts: 2,
                event_score: 12.0,
                percentage_of_total_score: 75.0
              }
            end

            let(:signed_up_row) do
              {
                id: signed_up.id,
                name: signed_up.name,
                weight: 4.0,
                counts: 1,
                event_score: 4.0,
                percentage_of_total_score: 25.0
              }
            end

            let(:page_view_row) do
              {
                id: page_view.id,
                name: page_view.name,
                weight: 0.0,
                counts: 3,
                event_score: 0.0,
                percentage_of_total_score: 0.0
              }
            end

            it 'is a breakdown of events for the user, ordered by score desc' do
              expect(subject).to eq [ran_report_row, signed_up_row, page_view_row]
            end

            context 'when limiting results' do
              let(:options) { {limit: 2} }

              it 'is the expected subset of rows' do
                expect(subject).to eq [ran_report_row, signed_up_row]
              end
            end

            context 'when paginating results' do
              let(:options) { {limit: 2, offset: 1} }

              it 'is the expected subset of rows' do
                expect(subject).to eq [signed_up_row, page_view_row]
              end
            end

            context 'when sorting by name' do
              let(:options) { {by: 'name'} }

              it 'sorts by name desc' do
                expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
              end
            end

            context 'when sorting by name desc' do
              let(:options) { {by: 'name', order: 'DESC'} }

              it 'sorts by name desc' do
                expect(subject).to eq [signed_up_row, ran_report_row, page_view_row]
              end
            end

            context 'when sorting by name asc' do
              let(:options) { {by: 'name', order: 'ASC'} }

              it 'sorts by name asc' do
                expect(subject).to eq [page_view_row, ran_report_row, signed_up_row]
              end
            end
          end
        end
      end
    end
  end

  describe '#score_breakdown' do
    let(:lookback) { 7 }
    let(:options) { {} }

    subject { db.score_breakdown(profile.id, lookback: lookback, **options).map(&:symbolize_keys) }

    context 'when there are no events' do
      it_behaves_like :no_results
    end

    context 'when there are events' do
      let!(:page_view) { fixtures.event(:page_view, id = 1) }
      let!(:signed_up) { fixtures.event(:signed_up, id = 2) }
      let!(:ran_report) { fixtures.event(:ran_report, id = 3) }

      context 'when the events are not part of the scoring profile' do
        it_behaves_like :no_results
      end

      context 'when the events are part of the scoring profile' do
        before do
          fixtures
            .profile(profile)
            .weights(signed_up: 10, ran_report: 100)
        end

        context 'when there are no users' do
          it 'is a list of events' do
            expect(subject).to eq [
              {
                id: 3,
                name: 'ran_report',
                weight: 100.0,
                counts: 0,
                event_score: 0,
                percentage_of_total_score: 0.0
              },
              {
                id: 2,
                name: 'signed_up',
                weight: 10.0,
                counts: 0,
                event_score: 0,
                percentage_of_total_score: 0.0
              }
            ]
          end
        end

        context 'when there are users' do
          let!(:user1) { fixtures.user('foo') }
          let!(:user2) { fixtures.user('bar') }
          let!(:user3) { fixtures.user('baz') }

          context 'when the users are inactive' do
            it 'is a list of events' do
              expect(subject).to eq [
                {
                  id: 3,
                  name: 'ran_report',
                  weight: 100.0,
                  counts: 0,
                  event_score: 0,
                  percentage_of_total_score: 0.0
                },
                {
                  id: 2,
                  name: 'signed_up',
                  weight: 10.0,
                  counts: 0,
                  event_score: 0,
                  percentage_of_total_score: 0.0
                }
              ]
            end
          end

          context 'when the users are active' do
            before do
              user1
                .profiles(profile)
                .events_by_day(
                  page_view: [0, -1, -7, -30], # not included: event is not part of the profile
                  signed_up: [
                               0,  # today is not included
                               -1,
                               -3,
                               -4,
                               -5,
                               -7,
                               -8  # not included since it's outside the lookback
                             ],
                ).score(profile, score: 0.25, raw_score: 50)

              user2
                .profiles(profile)
                .events_by_day(ran_report: [-1, -3, -5], signed_up: [-1, -2, -3, -4, -5])
                .score(profile, score: 1.0, raw_score: 350)
            end

            let(:event2_row) do
              {
                id: 2,
                name: 'signed_up',
                weight: 10.0,
                counts: 10,
                event_score: 100,
                percentage_of_total_score: 25.0
              }
            end

            let(:event3_row) do
              {
                id: 3,
                name: 'ran_report',
                weight: 100.0,
                counts: 3,
                event_score: 300,
                percentage_of_total_score: 75.0
              }
            end

            it 'is a list of events' do
              expect(subject).to eq [event3_row, event2_row]
            end

            context 'when sorting by a custom field' do
              let(:options) { {by: by, order: order} }

              context 'when sorting by name' do
                let(:by) { 'name' }

                context 'when sorting in ascending order' do
                  let(:order) { 'ASC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event3_row, event2_row]
                  end
                end

                context 'when sorting in descending order' do
                  let(:order) { 'DESC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event2_row, event3_row]
                  end
                end
              end

              context 'when sorting by count' do
                let(:by) { 'counts' }

                context 'when sorting in ascending order' do
                  let(:order) { 'ASC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event3_row, event2_row]
                  end
                end

                context 'when sorting in descending order' do
                  let(:order) { 'DESC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event2_row, event3_row]
                  end
                end
              end

              context 'when sorting by score' do
                let(:by) { 'event_score' }

                context 'when sorting in ascending order' do
                  let(:order) { 'ASC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event2_row, event3_row]
                  end
                end

                context 'when sorting in descending order' do
                  let(:order) { 'DESC' }

                  it 'is a list of events in the correct sorted order' do
                    expect(subject).to eq [event3_row, event2_row]
                  end
                end
              end
            end

            context 'when a user is blacklisted' do
              before { user2.blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [
                  {
                    id: 2,
                    name: 'signed_up',
                    weight: 10.0,
                    counts: 5,
                    event_score: 50,
                    percentage_of_total_score: 100.0
                  },
                  {
                    id: 3,
                    name: 'ran_report',
                    weight: 100.0,
                    counts: 0,
                    event_score: 0,
                    percentage_of_total_score: 0.0
                  }
                ]
              end
            end

            context 'when a user is part of a blacklisted group' do
              before { fixtures.group('123').users(user2).blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [
                  {
                    id: 2,
                    name: 'signed_up',
                    weight: 10.0,
                    counts: 5,
                    event_score: 50,
                    percentage_of_total_score: 100.0
                  },
                  {
                    id: 3,
                    name: 'ran_report',
                    weight: 100.0,
                    counts: 0,
                    event_score: 0,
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

  describe '#weighted_event_map' do
    let!(:page_view) { fixtures.event(:page_view) }
    let!(:signed_up) { fixtures.event(:signed_up) }

    subject { db.weighted_event_map(profile.id).symbolize_keys }

    context 'when the profile has no weighted events' do
      let(:profile) { double(:profile, id: 1) }

      it 'is empty' do
        expect(subject).to eq({})
      end
    end

    context 'when the profile has weighted events' do
      let(:profile) { fixtures.profile(1).weights(page_view: 10, signed_up: 100) }

      it 'is a map of event IDs => names' do
        expect(subject).to eq({
          page_view.id => 'page_view',
          signed_up.id => 'signed_up'
        })
      end
    end
  end

  describe '#event_weights' do
    subject { db.event_weights(profile.id).map(&:symbolize_keys) }

    context 'when there are no events' do
      it_behaves_like :no_results
    end

    context 'when there are events' do
      before do
        fixtures.event(:page_view, id = 1)
        fixtures.event(:signed_up, id = 2)
        fixtures.event(:ran_report, id = 3)
      end

      context 'when the events are not part of the profile' do
        it_behaves_like :no_results
      end

      context 'when the events are part of the profile' do
        before do
          fixtures.profile(profile).weights(page_view: 10, signed_up: 100)
        end

        it 'is a list of events and weights' do
          expect(subject).to eq [
            {id: 1, name: 'page_view', weight: 10.0},
            {id: 2, name: 'signed_up', weight: 100.0}
          ]
        end
      end
    end
  end
end
