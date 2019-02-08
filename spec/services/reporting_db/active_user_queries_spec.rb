require 'rails_helper'

RSpec.describe ReportingDB::ActiveUserQueries do
  let(:profile) { fixtures.profile(1) }

  let(:page_view) { fixtures.event(:page_view) }
  let(:signed_up) { fixtures.event(:signed_up) }
  let(:ran_report) { fixtures.event(:ran_report) }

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
end
