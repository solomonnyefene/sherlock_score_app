require 'rails_helper'

RSpec.describe Query::Events do
  let(:profile) { fixtures.profile(1) }

  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe 'legacy accessors' do
    describe '#events_search' do
      let(:query) { '' }
      let(:lookback) { 7 }
      let(:limit) { 10 }

      subject do
        factory.events(
          profile_id: profile.id,
          matches: query,
          count_lookback: lookback,
          timezone: 'UTC',
          include: {
            id: true,
            name: true,
            count: true,
            person_count: true
          },
          order_by: 'person_count',
          limit: limit
        ).map(&:symbolize_keys)
      end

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
                count: 0,
                person_count: 0
              },
              {
                id: 2,
                name: 'signed_up',
                count: 0,
                person_count: 0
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
                  count: 0,
                  person_count: 0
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
                  count: 5,
                  person_count: 2
                },
                {
                  id: 1,
                  name: 'page_view',
                  count: 1,
                  person_count: 1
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
                    count: 1,
                    person_count: 1
                  },
                  {
                    id: 2,
                    name: 'signed_up',
                    count: 2,
                    person_count: 1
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
                    count: 1,
                    person_count: 1
                  },
                  {
                    id: 2,
                    name: 'signed_up',
                    count: 2,
                    person_count: 1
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
                    count: 1,
                    person_count: 1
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
