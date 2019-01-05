require 'rails_helper'

RSpec.describe ReportingDB::ScoresQueries do
  let(:profile) { fixtures.profile(1) }

  describe '#event_weights' do
    subject { db.event_weights(profile.id).map(&:symbolize_keys) }

    context 'when there are no events' do
      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when there are events' do
      before do
        fixtures.event(:page_view, id = 1)
        fixtures.event(:signed_up, id = 2)
        fixtures.event(:ran_report, id = 3)
      end

      context 'when the events are not part of the profile' do
        it 'is empty' do
          expect(subject).to be_empty
        end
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
