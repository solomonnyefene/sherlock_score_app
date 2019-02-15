require 'rails_helper'

RSpec.describe Query::Events do
  let(:profile) { fixtures.profile(1) }

  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe 'legacy accessors' do
    describe '#find_event' do
      let(:lookback) { 7 }

      subject do
        factory.events(
          profile_id: profile.id,
          event_id: event.id,
          lookback: lookback,
          timezone: 'UTC',
          include: {
            id: true,
            name: true,
            count: true,
            user_count: true,
            avg_times_per_user: true,
            score: true,
            avg_user_score: true
          }
        ).first&.symbolize_keys
      end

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
              user_count: 0,
              count: 0,
              avg_times_per_user: 0.0,
              avg_user_score: 0.0,
              score: 0.0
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
                user_count: 0,
                count: 0,
                avg_times_per_user: 0.0,
                avg_user_score: 0.0,
                score: 0.0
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
                  user_count: 0,
                  count: 0,
                  avg_times_per_user: 0.0,
                  avg_user_score: 0.0,
                  score: 0.0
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
                    user_count: 1,
                    count: 4,
                    avg_times_per_user: 4.0,
                    avg_user_score: 1.0,
                    score: 0.0
                  )
                end

                context 'when the event is part of the scoring profile' do
                  before { fixtures.profile(profile).weights(page_view: 10) }

                  it 'includes the total score' do
                    expect(subject).to eq(
                      id: 1,
                      name: 'page_view',
                      user_count: 1,
                      count: 4,
                      avg_times_per_user: 4.0,
                      avg_user_score: 1.0,
                      score: 40.0
                    )
                  end
                end

                context 'when the lookback is today' do
                  let(:lookback) { 0 }

                  it 'is event details' do
                    expect(subject).to eq(
                      id: 1,
                      name: 'page_view',
                      user_count: 2,
                      count: 2,
                      avg_times_per_user: 1.0,
                      avg_user_score: 0.75,
                      score: 0.0
                    )
                  end

                  context 'when a user is blacklisted' do
                    before { user1.blacklist }

                    it 'is omitted from results' do
                      expect(subject).to eq(
                        id: 1,
                        name: 'page_view',
                        user_count: 1,
                        count: 1,
                        avg_times_per_user: 1.0,
                        avg_user_score: 0.5,
                        score: 0.0
                      )
                    end
                  end

                  context 'when a user is part of a blacklisted group' do
                    before { fixtures.group('acme').users(user1).blacklist }

                    it 'is omitted from results' do
                      expect(subject).to eq(
                        id: 1,
                        name: 'page_view',
                        user_count: 1,
                        count: 1,
                        avg_times_per_user: 1.0,
                        avg_user_score: 0.5,
                        score: 0.0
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

    describe '#events_search' do
      let(:query) { '' }
      let(:lookback) { 7 }
      let(:limit) { 10 }

      subject do
        factory.events(
          profile_id: profile.id,
          matches: query,
          lookback: lookback,
          timezone: 'UTC',
          include: {
            id: true,
            name: true,
            count: true,
            user_count: true
          },
          order_by: 'user_count',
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
                user_count: 0
              },
              {
                id: 2,
                name: 'signed_up',
                count: 0,
                user_count: 0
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
                  user_count: 0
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
                  user_count: 2
                },
                {
                  id: 1,
                  name: 'page_view',
                  count: 1,
                  user_count: 1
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
                    user_count: 1
                  },
                  {
                    id: 2,
                    name: 'signed_up',
                    count: 2,
                    user_count: 1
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
                    user_count: 1
                  },
                  {
                    id: 2,
                    name: 'signed_up',
                    count: 2,
                    user_count: 1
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
                    user_count: 1
                  }
                ]
              end
            end
          end
        end
      end
    end

    describe '#event_breakdown_for_user' do
      let!(:page_view) { fixtures.event(:page_view, id = 1) }
      let!(:ran_report) { fixtures.event(:ran_report, id = 2) }
      let!(:signed_up) { fixtures.event(:signed_up, id = 3) }

      let(:options) { {} }

      subject do
        factory.events(
          profile_id: profile.id,
          user_id: user.id,
          lookback: lookback,
          timezone: 'UTC',
          nonzero_count_only: true,
          include: {
            id: true,
            name: true,
            weight: true,
            count: true,
            score: true,
            percentage_of_total_score: true
          },
          order_by: options[:by] || 'score',
          desc: options[:order].nil? || options[:order].casecmp('desc').zero?,
          **options
        ).map(&:symbolize_keys)
      end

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

            context 'when some events are part of the scoring profile' do
              before { profile.weights(signed_up: 4, ran_report: 6) }

              let(:ran_report_row) do
                {
                  id: ran_report.id,
                  name: ran_report.name,
                  weight: 6.0,
                  count: 20,
                  score: 120.0,
                  percentage_of_total_score: 75.0
                }
              end

              let(:signed_up_row) do
                {
                  id: signed_up.id,
                  name: signed_up.name,
                  weight: 4.0,
                  count: 10,
                  score: 40.0,
                  percentage_of_total_score: 25.0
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

            context 'when some events are part of the scoring profile' do
              before { profile.weights(signed_up: 4, ran_report: 6) }

              let(:ran_report_row) do
                {
                  id: ran_report.id,
                  name: ran_report.name,
                  weight: 6.0,
                  count: 2,
                  score: 12.0,
                  percentage_of_total_score: 75.0
                }
              end

              let(:signed_up_row) do
                {
                  id: signed_up.id,
                  name: signed_up.name,
                  weight: 4.0,
                  count: 1,
                  score: 4.0,
                  percentage_of_total_score: 25.0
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

            context 'when some events are part of the scoring profile' do
              before { profile.weights(signed_up: 4, ran_report: 6) }

              let(:ran_report_row) do
                {
                  id: ran_report.id,
                  name: ran_report.name,
                  weight: 6.0,
                  count: 2,
                  score: 12.0,
                  percentage_of_total_score: 75.0
                }
              end

              let(:signed_up_row) do
                {
                  id: signed_up.id,
                  name: signed_up.name,
                  weight: 4.0,
                  count: 1,
                  score: 4.0,
                  percentage_of_total_score: 25.0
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
  end
end
