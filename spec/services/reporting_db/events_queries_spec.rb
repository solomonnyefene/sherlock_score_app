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
end
