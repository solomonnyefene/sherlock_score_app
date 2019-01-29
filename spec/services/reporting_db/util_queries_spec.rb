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

  describe '#user_blacklist' do
    subject { db.user_blacklist.map(&:symbolize_keys) }

    context 'when the blacklist is empty' do
      it_behaves_like :no_results
    end

    context 'when the blacklist has users' do
      let!(:user1) { fixtures.user('1234', id = 1).blacklist }
      let!(:user2) { fixtures.user('5678', id = 2).blacklist }
      let!(:user3) { fixtures.user('9999', id = 3) }

      it 'is a list of user IDs' do
        expect(subject).to eq [
          {user_id: user1.id},
          {user_id: user2.id}
        ]
      end
    end
  end

  describe '#user_blacklisted?' do
    subject { db.user_blacklisted?(user.id) }

    let!(:user) { fixtures.user('1234') }

    context 'when the user is not blacklisted' do
      it 'is false' do
        expect(subject).to be false
      end
    end

    context 'when the user is blacklisted' do
      before { user.blacklist }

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

  describe '#group_blacklist' do
    subject { db.group_blacklist.map(&:symbolize_keys) }

    context 'when the blacklist is empty' do
      it_behaves_like :no_results
    end

    context 'when the blacklist has groups' do
      let!(:group1) { fixtures.group('1234', id = 1).blacklist }
      let!(:group2) { fixtures.group('5678', id = 2).blacklist }
      let!(:group3) { fixtures.group('9999', id = 3) }

      it 'is a list of group IDs' do
        expect(subject).to eq [
          {group_id: group1.id},
          {group_id: group2.id}
        ]
      end
    end
  end

  describe '#group_blacklisted?' do
    subject { db.group_blacklisted?(group.id) }

    let!(:group) { fixtures.group('1234') }

    context 'when the group is not blacklisted' do
      it 'is false' do
        expect(subject).to be false
      end
    end

    context 'when the group is blacklisted' do
      before { group.blacklist }

      it 'is true' do
        expect(subject).to be true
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
