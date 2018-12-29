require 'rails_helper'

RSpec.describe ReportingDB::ActiveUserQueries do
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
    let(:profile) { fixtures.profile(1) }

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
        before { user.events_by_day(pageview: -1) }

        context 'when the event is not part of the scoring profile' do
          it 'is nil' do
            # FIXME: pretty sure this is incorrect
            expect(subject).to be_nil
          end
        end

        context 'when the event is part of the scoring profile' do
          before { profile.weights(pageview: 10).users(user) }

          it "yesterday's date" do
            expect(subject).to eq (Time.now.utc - 1.day).to_date
          end
        end
      end
    end
  end

  describe '#active_user' do
    let(:profile) { fixtures.profile(1) }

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
end
