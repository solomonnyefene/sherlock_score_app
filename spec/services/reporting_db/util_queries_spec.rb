require 'rails_helper'

RSpec.describe ReportingDB::UtilQueries do
  describe '#has_data?' do
    subject { db.has_data? }

    context 'when there is no data' do
      it 'is false' do
        expect(subject).to be false
      end
    end

    context 'when there are users' do
      before { fixtures.user('foo') }

      it 'is true' do
        expect(subject).to be true
      end
    end

    context 'when there are groups' do
      before { fixtures.group('foo') }

      it 'is true' do
        expect(subject).to be true
      end
    end
  end
end
