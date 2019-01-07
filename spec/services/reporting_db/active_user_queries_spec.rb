require 'rails_helper'

RSpec.describe ReportingDB::ActiveUserQueries do
  let(:profile) { fixtures.profile(1) }

  let(:page_view) { fixtures.event(:page_view) }
  let(:signed_up) { fixtures.event(:signed_up) }
  let(:ran_report) { fixtures.event(:ran_report) }

  describe '#user_group' do
    subject { db.user_group(user.id) }

    context 'when the user does not exist' do
      let(:user) { double(:user, id: 1) }

      it 'is nil' do
        expect(subject).to be_nil
      end
    end

    context 'when the user exists' do
      let(:user) { fixtures.user('foo@bar.com') }

      context 'when the user does not belong to a group' do
        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the user belongs to a group' do
        let!(:group) { fixtures.group('1234').users(user) }

        it 'is the group ID' do
          expect(subject).to eq group.id
        end
      end
    end
  end

  describe '#user_first_seen' do
    subject { db.user_first_seen(user.id) }

    context 'when the user does not exist' do
      let(:user) { double(:user, id: 1) }

      it 'is nil' do
        expect(subject).to be_nil
      end
    end

    context 'when the user exists' do
      let(:user) { fixtures.user('foo@bar.com') }

      context 'when the user does not have the created_at trait' do
        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the user has the created_at trait' do
        before { user.traits(created_at: created_at) }

        context 'when the created_at trait is not a timestamp' do
          let(:created_at) { 'foo' }

          it 'is nil' do
            expect(subject).to be_nil
          end
        end

        context 'when the created_at trait is a timestamp' do
          let(:created_at) { '2018-12-29T00:12:58Z' }

          it 'is a unix timestamp in milliseconds' do
            expect(subject).to eq 1546042378000
          end

          context 'when the timestamp is missing the T separator' do
            let(:created_at) { '2018-12-29 00:12:58Z' }

            it 'is a unix timestamp in milliseconds' do
              expect(subject).to eq 1546042378000
            end
          end

          context 'when the timestamp is missing a timezone' do
            let(:created_at) { '2018-12-29 00:12:58' }

            it 'is nil' do
              expect(subject).to be_nil
            end
          end

          context 'when the timestamp has an explicit UTC offset' do
            let(:created_at) { '2018-12-29T00:12:58+00:00' }

            it 'is a unix timestamp in milliseconds' do
              expect(subject).to eq 1546042378000
            end
          end

          context 'when the timestamp has an explicit AEST offset' do
            let(:created_at) { '2018-12-29T00:12:58+10:00' }

            it 'is a unix timestamp in milliseconds' do
              expect(subject).to eq 1546006378000
            end
          end

          context 'when the timestamp has a millisecond component' do
            let(:created_at) { '2018-12-29T00:12:58.123Z' }

            it 'is ignored' do
              expect(subject).to eq 1546042378000
            end
          end

          context 'when the timestamp has a microsecond component' do
            let(:created_at) { '2018-12-29T00:12:58.123456Z' }

            it 'is ignored' do
              expect(subject).to eq 1546042378000
            end
          end

          context 'when the timestamp has a nanosecond component' do
            let(:created_at) { '2018-12-29T00:12:58.123456789Z' }

            it 'is ignored' do
              expect(subject).to eq 1546042378000
            end
          end
        end
      end
    end
  end

  describe '#user_last_seen' do
    subject { db.user_last_seen(user.id, profile.id) }

    context 'when the user does not exist' do
      let(:user) { double(:user, id: 1) }

      it 'is nil' do
        expect(subject).to be_nil
      end
    end

    context 'when the user exists' do
      let(:user) { fixtures.user('foo@bar.com') }

      context 'when the user has not done any events' do
        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the user did an event yesterday' do
        before { user.events_by_day(page_view: -1) }

        context 'when the event is not part of the scoring profile' do
          it 'is nil' do
            expect(subject).to be_nil
          end
        end

        context 'when the event is part of the scoring profile' do
          before { profile.weights(page_view: 10).users(user) }

          it "yesterday's date" do
            expect(subject).to eq (Time.now.utc - 1.day).to_date
          end
        end
      end
    end
  end

  describe '#active_user' do
    subject { db.active_user(profile.id, user.id)&.symbolize_keys }

    context 'when the user does not exist' do
      let(:user) { double(:user, id: 1) }

      it 'is nil' do
        expect(subject).to be_nil
      end
    end

    context 'when the user exists' do
      let(:user) { fixtures.user('12345') }

      context 'when the user has no score' do
        it 'is user details' do
          # FIXME: should scores be coerced to zero?
          expect(subject).to eq(
            id: user.id,
            tracking_id: '12345',
            score: nil,
            score_yesterday: nil,
            score_last_period: nil,
            score_change: nil,
            email: nil
          )
        end
      end

      context 'when the user has a score' do
        before do
          user.score(profile, {
            raw_score: 1400,
            score: 1.0,
            score_yesterday: 0.5,
            score_last_period: 0.25,
            score_change: 0.5
          })
        end

        it 'is user details' do
          expect(subject).to eq(
            id: user.id,
            tracking_id: '12345',
            score: 1.0,
            score_yesterday: 0.5,
            score_last_period: 0.25,
            score_change: 0.5,
            email: nil
          )
        end

        context 'when the user has an email trait' do
          before { user.traits(email: 'foo@bar.com') }

          it 'is user details' do
            expect(subject).to eq(
              id: user.id,
              tracking_id: '12345',
              score: 1.0,
              score_yesterday: 0.5,
              score_last_period: 0.25,
              score_change: 0.5,
              email: 'foo@bar.com'
            )
          end
        end
      end
    end
  end

  describe '#traits_for_user' do
    subject { db.traits_for_user(user.id).map(&:symbolize_keys).sort_by { |row| row.first } }

    context 'when the user does not exist' do
      let(:user) { double(:user, id: 1) }

      it 'is an empty array' do
        expect(subject).to be_empty
      end
    end

    context 'when the user exists' do
      let(:user) { fixtures.user('12345') }

      context 'when the user has no traits' do
        it 'is an empty array' do
          expect(subject).to be_empty
        end
      end

      context 'when the user has traits' do
        before { user.traits(email: 'foo@bar.com', foo: 'bar') }

        it 'is an array of traits' do
          expect(subject).to eq [
            {name: 'email', value: 'foo@bar.com'},
            {name: 'foo', value: 'bar'}
          ]
        end
      end
    end
  end

  describe '#event_breakdown_for_user' do
    let(:options) { {} }

    subject { db.event_breakdown_for_user(profile.id, user.id, lookback: lookback, **options).map(&:symbolize_keys) }

    context 'when there is no lookback' do
      let(:lookback) { -1 }

      context 'when the user does not exist' do
        let(:user) { double(:user, id: 1) }

        it 'is an empty array' do
          expect(subject).to be_empty
        end
      end

      context 'when the user exists' do
        let(:user) { fixtures.user('12345').profiles(profile) }

        context 'when the user has not done any events' do
          it 'is an empty array' do
            expect(subject).to be_empty
          end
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

        it 'is an empty array' do
          expect(subject).to be_empty
        end
      end

      context 'when the user exists' do
        let(:user) { fixtures.user('12345').profiles(profile) }

        context 'when the user has not done any events' do
          it 'is an empty array' do
            expect(subject).to be_empty
          end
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

        it 'is an empty array' do
          expect(subject).to be_empty
        end
      end

      context 'when the user exists' do
        let(:user) { fixtures.user('12345').profiles(profile) }

        context 'when the user has not done any events' do
          it 'is an empty array' do
            expect(subject).to be_empty
          end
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

  describe '#score_over_time_for_user' do
    subject { db.score_over_time_for_user(profile.id, user.id).map(&:symbolize_keys) }

    context 'when the user does not exist' do
      let(:user) { double(:user, id: 23) }

      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when the user exists' do
      let(:user) { fixtures.user('1234') }

      context 'when the users is inactive' do
        it 'is empty' do
          expect(subject).to be_empty
        end
      end

      context 'when the user is active' do
        before do
          user.score_over_time(profile,
            {days_ago: 0, raw_score: 1200, score: 0.1}, # today's data is not included
            {days_ago: -1, raw_score: 1000, score: 0.125 },
            {days_ago: -2, raw_score: 2000, score: 0.25 },
            {days_ago: -3, raw_score: 0, score: 0 },
          )
        end

        let(:expected_results) do
          [
            {
              days_ago: 0,
              score: 0.125
            },
            {
              days_ago: 1,
              score: 0.25
            },
            {
              days_ago: 2,
              score: 0.0
            }
          ]
        end

        it 'is the score over time' do
          expect(subject).to eq expected_results
        end

        context 'when a user is blacklisted' do
          before { user.blacklist }

          it 'is included in the results' do
            expect(subject).to eq expected_results
          end
        end

        context 'when the user belongs to a blacklisted group' do
          before { fixtures.group('1111').users(user).blacklist }

          it 'is included in results' do
            expect(subject).to eq expected_results
          end
        end
      end
    end
  end
end
