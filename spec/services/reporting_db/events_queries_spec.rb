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
end
