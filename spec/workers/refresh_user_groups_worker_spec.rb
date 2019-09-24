require 'rails_helper'
require 'securerandom'

RSpec.describe RefreshUserGroupsWorker do
  subject { RefreshUserGroupsWorker.new }

  describe 'perform' do
    context 'when a product has user-mapped group traits' do
      let!(:group) { fixtures.group('1234') }
      let!(:user) { fixtures.user('foo').traits(group_id: '1234') }
      let!(:product) { create(:product, account_id_mapping: 'group_id') }
      let!(:subscription) { create :subscription, account: product.account }

      it 'populates the user_groups table with the correct users' do
        subject.perform(product.id)

        expect(connection.query('SELECT * FROM user_groups').to_a).to eq([
                                                                           { 'user_id' => user.id, 'group_id' => group.id }
                                                                         ])
      end

      context 'when the user_groups table contains records already' do
        let!(:old_user) { fixtures.user('bar').group(group) }

        it 'truncates previous records' do
          subject.perform(product.id)

          expect(connection.query('SELECT * FROM user_groups').to_a).to_not include(
            { 'user_id' => old_user.id, 'group_id' => group.id }
          )
        end
      end
    end
  end
end
