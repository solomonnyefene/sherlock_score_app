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
