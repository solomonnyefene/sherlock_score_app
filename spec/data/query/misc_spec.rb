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

    describe '#count_all_users_within_lookback' do
      let(:lookback) { 7 }

      subject { factory.misc.count_all_users_within_lookback(lookback: lookback) }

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
end
