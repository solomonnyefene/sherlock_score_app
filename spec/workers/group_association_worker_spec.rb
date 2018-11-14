require 'rails_helper'
require 'securerandom'

RSpec.describe GroupAssociationWorker do
  subject { GroupAssociationWorker.new }

  describe 'perform' do
    context 'when a product has user-mapped group traits' do
      let(:new_user_id) { rand(1_000..2_000) }
      let(:id_trait_id) { rand(3_000..4_000) }
      let(:name_trait_id) { rand(5_000..6_000) }
      let(:last_value_id) { rand(7_000..7_000) }
      let(:new_group_id) { rand(8_000..9_000).to_s }
      let(:mapping_id_trait) { 'user-mapped trait with group id values' }
      let(:mapping_name_trait) { 'user-mapped trait with group names' }
      let(:product) do
        create(:product, {
          account_id_mapping: mapping_id_trait,
          account_display_name_mapping: mapping_name_trait,
        })
      end

      before do
        seed(
          table: 'user_trait_values',
          columns: %w[user_id trait_id last_value_id],
          values: [new_user_id, id_trait_id, last_value_id]
        )
        seed(
          table: 'user_trait_values',
          columns: %w[user_id trait_id last_value_id],
          values: [new_user_id, name_trait_id, last_value_id]
        )
        seed(
          table: 'trait_values',
          columns: %w[id value],
          values: [last_value_id, new_group_id]
        )
        seed(
          table: 'user_traits',
          columns: %w[id name],
          values: [id_trait_id, mapping_id_trait]
        )
        seed(
          table: 'user_traits',
          columns: %w[id name],
          values: [name_trait_id, mapping_name_trait]
        )

        allow(product).to receive(:display_trait_scope).and_return('user')
        allow(product).to receive(:display_trait).and_return(mapping_name_trait)
      end

      it 'populates the user_groups table with the correct users' do
        subject.perform(product.id)

        expect(db.query('SELECT * FROM user_groups').to_a).to eq([
          { 'user_id' => new_user_id, 'group_id' => new_group_id.to_i }
        ])
      end

      context 'when the user_groups table contains records already' do
        let(:old_user_id) { 99 }
        let(:old_group_id) { rand(100_000..110_000).to_s }

        before do
          seed(
            table: 'user_groups',
            columns: %w[user_id group_id],
            values: [old_user_id, old_group_id]
          )
        end

        it 'truncates previous records' do
          subject.perform(product.id)

          expect(db.query('SELECT * FROM user_groups').to_a).to_not include(
            { 'user_id' => old_user_id, 'group_id' => old_group_id.to_i }
          )
        end

        context 'when a call fails' do
          let(:new_group_id) { SecureRandom.uuid.delete('-') }

          it 'rolls back properly' do
            subject.perform(product.id)

            expect(db.query('SELECT * FROM user_groups').to_a).to eq([
              { 'user_id' => old_user_id, 'group_id' => old_group_id.to_i }
            ])
          end
        end
      end
    end

    context 'when a product uses segment group calls' do
      let(:product) do
        create(:product, account_id_mapping: 'group id')
      end

      before do
        allow(product).to receive(:display_trait_scope).and_return('group')
      end

      it 'skips populating the user groups table' do
        subject.perform(product.id)

        expect(db.query('SELECT * FROM user_groups').to_a).to be_empty
      end
    end
  end
end
