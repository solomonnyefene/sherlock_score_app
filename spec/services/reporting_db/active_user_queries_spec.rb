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

    context 'when the user exists but does not belong to a group' do
      let(:user) { fixtures.user('foo@bar.com') }

      it 'is nil' do
        expect(subject).to be_nil
      end
    end

    context 'when the user exists and belongs to a group' do
      let(:group) { fixtures.group('1234') }

      let(:user) { fixtures.user('foo@bar.com').groups(group) }

      it 'is the group ID' do
        expect(subject).to eq group.id
      end
    end
  end
end
