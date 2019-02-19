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

  describe '#blacklist_user' do
    subject { db.user_blacklisted?(user.id) }

    let!(:user) { fixtures.user('1234') }

    context 'when the user is not already blacklisted' do
      before { db.blacklist_user(user.id) }

      it 'blacklists the user' do
        expect(subject).to be true
      end
    end

    context 'when the user is already blacklisted' do
      before do
        user.blacklist
        db.blacklist_user(user.id)
      end

      it 'is a noop' do
        expect(subject).to be true
      end
    end
  end

  describe '#whitelist_user' do
    subject { db.user_blacklisted?(user.id) }

    let!(:user) { fixtures.user('1234') }

    context 'when the user is not already blacklisted' do
      before { db.whitelist_user(user.id) }

      it 'is a noop' do
        expect(subject).to be false
      end
    end

    context 'when the user is already blacklisted' do
      before do
        user.blacklist
        db.whitelist_user(user.id)
      end

      it 'whitelists the user' do
        expect(subject).to be false
      end
    end
  end

  describe '#blacklist_group' do
    subject { db.group_blacklisted?(group.id) }

    let!(:group) { fixtures.group('1234') }

    context 'when the group is not already blacklisted' do
      before { db.blacklist_group(group.id) }

      it 'blacklists the group' do
        expect(subject).to be true
      end
    end

    context 'when the group is already blacklisted' do
      before do
        group.blacklist
        db.blacklist_group(group.id)
      end

      it 'is a noop' do
        expect(subject).to be true
      end
    end
  end

  describe '#whitelist_group' do
    subject { db.group_blacklisted?(group.id) }

    let!(:group) { fixtures.group('1234') }

    context 'when the group is not already blacklisted' do
      before { db.whitelist_group(group.id) }

      it 'is a noop' do
        expect(subject).to be false
      end
    end

    context 'when the group is already blacklisted' do
      before do
        group.blacklist
        db.whitelist_group(group.id)
      end

      it 'whitelists the group' do
        expect(subject).to be false
      end
    end
  end
end
