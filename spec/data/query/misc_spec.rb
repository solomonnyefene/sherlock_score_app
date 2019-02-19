require 'rails_helper'

RSpec.describe Query::Misc do
  let(:profile) { fixtures.profile(1) }

  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe 'legacy accessors' do
    describe '#has_data?' do
      subject { factory.misc.has_data? }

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
      subject { connection.query('SELECT user_id FROM user_blacklist WHERE user_id = ?', user.id).any? }

      let!(:user) { fixtures.user('1234') }

      context 'when the user is not already blacklisted' do
        before { factory.misc.blacklist_user(user.id) }

        it 'blacklists the user' do
          expect(subject).to be true
        end
      end

      context 'when the user is already blacklisted' do
        before do
          user.blacklist
          factory.misc.blacklist_user(user.id)
        end

        it 'is a noop' do
          expect(subject).to be true
        end
      end
    end

    describe '#whitelist_user' do
      subject { connection.query('SELECT user_id FROM user_blacklist WHERE user_id = ?', user.id).any? }

      let!(:user) { fixtures.user('1234') }

      context 'when the user is not already blacklisted' do
        before { factory.misc.whitelist_user(user.id) }

        it 'is a noop' do
          expect(subject).to be false
        end
      end

      context 'when the user is already blacklisted' do
        before do
          user.blacklist
          factory.misc.whitelist_user(user.id)
        end

        it 'whitelists the user' do
          expect(subject).to be false
        end
      end
    end

    describe '#blacklist_group' do
      subject { connection.query('SELECT group_id FROM group_blacklist WHERE group_id = ?', group.id).any? }

      let!(:group) { fixtures.group('1234') }

      context 'when the group is not already blacklisted' do
        before { factory.misc.blacklist_group(group.id) }

        it 'blacklists the group' do
          expect(subject).to be true
        end
      end

      context 'when the group is already blacklisted' do
        before do
          group.blacklist
          factory.misc.blacklist_group(group.id)
        end

        it 'is a noop' do
          expect(subject).to be true
        end
      end
    end

    describe '#whitelist_group' do
      subject { connection.query('SELECT group_id FROM group_blacklist WHERE group_id = ?', group.id).any? }

      let!(:group) { fixtures.group('1234') }

      context 'when the group is not already blacklisted' do
        before { factory.misc.whitelist_group(group.id) }

        it 'is a noop' do
          expect(subject).to be false
        end
      end

      context 'when the group is already blacklisted' do
        before do
          group.blacklist
          factory.misc.whitelist_group(group.id)
        end

        it 'whitelists the group' do
          expect(subject).to be false
        end
      end
    end
  end
end
