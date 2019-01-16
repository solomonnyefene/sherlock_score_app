require 'rails_helper'

RSpec.describe Refreshers::UserGroups do
  let(:id_trait) { 'group_id' }

  let(:product) { create(:product, account_id_mapping: id_trait) }

  let(:refresher) { described_class.new(product, db) }

  let(:user_groups) { fixtures.select(:user_groups, :user_id, :group_id) }

  describe '#refresh' do
    subject { refresher.refresh }

    let!(:user1) { fixtures.user('123', id = 1) }
    let!(:user2) { fixtures.user('456', id = 2) }
    let!(:user3) { fixtures.user('789', id = 3) }
    let!(:user4) { fixtures.user('000', id = 4) }

    let!(:group1) { fixtures.group('abc', id = 10) }
    let!(:group2) { fixtures.group('xyz', id = 20) }

    context 'when there are no users with the trait' do
      context 'when there are no users assigned to groups' do
        it 'is a noop' do
          subject

          expect(user_groups).to be_empty
        end
      end

      context 'when there are users assigned to groups' do
        before { group1.users(user1, user2) }

        it 'empties the user_groups table' do
          subject

          expect(user_groups).to be_empty
        end
      end
    end

    context 'when there are users with the trait' do
      before do
        user1.traits(group_id: 'abc')
        user2.traits(group_id: 'abc')
        user3.traits(group_id: 'xyz')
        user4.traits(group_id: 'foobar') # group does not exist

        # any existing associations are removed:
        group2.users(user1, user2, user3, user4)
      end

      it 'assigns users to existing groups according to the configured trait' do
        subject

        expect(user_groups).to eq [
          {user_id: 1, group_id: 10},
          {user_id: 2, group_id: 10},
          {user_id: 3, group_id: 20}
        ]
      end
    end
  end
end
