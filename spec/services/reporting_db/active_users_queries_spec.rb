require 'rails_helper'

RSpec.describe ReportingDB::ActiveUsersQueries do
  let(:profile) { fixtures.profile(1) }

  describe '#count_all_users_within_lookback' do
    let(:lookback) { 7 }

    subject { db.count_all_users_within_lookback(lookback: lookback) }

    context 'when there are no users' do
      it 'is zero' do
        expect(subject).to eq 0
      end
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('1234').profiles(profile) }
      let!(:user2) { fixtures.user('5678').profiles(profile) }

      context 'when the users have done no events' do
        it 'is zero' do
          expect(subject).to eq 0
        end
      end

      context 'when the users have done events' do
        before do
          user1.events_by_day(
            pageview: [
              0,  # events from today aren't currently counted
              -1,
              -8, # not counted - outside the lookback
            ],
            signed_up: [-1, -2]
          )

          user2.events_by_day(pageview: [0, -30])
        end

        context 'when the lookback is seven days' do
          it 'is the expected count' do
            expect(subject).to eq 1
          end
        end

        context 'when the lookback is thirty days' do
          let(:lookback) { 30 }

          it 'is the expected count' do
            expect(subject).to eq 2
          end
        end
      end
    end
  end
end
