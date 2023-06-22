# == Schema Information
#
# Table name: products
#
#  id                           :bigint           not null, primary key
#  account_id                   :bigint           not null
#  created_at                   :datetime         not null
#  updated_at                   :datetime         not null
#  reporting_database           :string(255)
#  km_key                       :string(255)
#  timezone                     :string(255)      default("UTC"), not null
#  name                         :string(255)
#  account_id_mapping           :string(255)
#  account_display_name_mapping :string(255)
#  owner_name_trait             :string(255)      default("owner_name")
#  owner_email_trait            :string(255)      default("owner_email")
#  set_owner_manually           :boolean          default(FALSE)
#  apply_account_owner          :boolean          default(FALSE)
#  prev_owner_name_trait        :string(255)
#  prev_owner_email_trait       :string(255)
#
require 'rails_helper'

RSpec.describe Product do
  it { expect(subject).to belong_to :account }
  it { expect(subject).to have_many :scores }
  it { expect(subject).to have_many :connections }
  it { expect(subject).to have_many :segments }

  it { expect(subject).to validate_presence_of :account_id }
  it { expect(subject).to validate_presence_of :km_key }
  it { expect(subject).to validate_presence_of :reporting_database }
  it { expect(subject).to validate_presence_of :timezone }

  describe 'scopes' do
    let!(:inactive_product) do
      subscription = create(:subscription, status: :unpaid)
      account = create(:account, subscription: subscription)
      create(:product, account: account)
    end

    let!(:active_product) do
      subscription = create(:subscription, status: :active)
      account = create(:account, subscription: subscription)
      create(:product, account: account)
    end

    describe '.active' do
      context 'when subscription is active' do
        it 'returns the product' do
          expect(Product.active).to include active_product
        end
      end

      context 'when subscription is inactive' do
        it 'omits the product' do
          expect(Product.active).to_not include inactive_product
        end
      end
    end
  end

  describe '#id_trait' do
    subject { product.id_trait }

    context 'when the product is not configured with an account ID mapping' do
      let(:product) { create(:product) }

      context 'when there are no group traits' do
        xit 'is the default' do
          expect(subject).to eq 'name'
        end
      end

      context 'when there are group traits' do
        before { fixtures.group_trait('foo') }

        it 'is the default group ID mapping trait' do
          expect(subject).to eq 'group id'
        end
      end
    end

    context 'when the product has an account ID mapping' do
      let(:product) { create(:product, account_id_mapping: 'account_id') }

      context 'when there are no group traits' do
        it 'is the configured value' do
          expect(subject).to eq 'account_id'
        end
      end

      context 'when there are group traits' do
        before { fixtures.group_trait('foo') }

        it 'is the configured value' do
          expect(subject).to eq 'account_id'
        end
      end
    end
  end

  describe '#display_trait' do
    subject { product.display_trait }

    context 'when the product is not configured with an account display name mapping' do
      let(:product) { create(:product) }

      it 'is the default' do
        expect(subject).to eq 'name'
      end
    end

    context 'when the product has an account display name mapping' do
      let(:product) { create(:product, account_display_name_mapping: 'account_name') }

      it 'is the configured value' do
        expect(subject).to eq 'account_name'
      end
    end
  end

  describe '#display_trait_scope' do
    let(:display_trait) { 'name' }

    subject { product.display_trait_scope }

    context 'when the product is not configured with an account ID mapping' do
      let(:product) { create(:product) }

      xit 'is the default' do
        expect(subject).to eq 'user'
      end
    end

    context 'when the product has trait mappings' do
      let(:product) { create(:product, account_id_mapping: account_id_mapping, account_display_name_mapping: display_trait) }

      context 'when the ID mapping uses the "group id" trait' do
        let(:account_id_mapping) { 'group id' }

        it 'is the group scope' do
          expect(subject).to eq 'group'
        end
      end

      context 'when the ID mapping uses some other trait' do
        let(:account_id_mapping) { 'account ID' }

        context 'when the display trait is an existing group trait' do
          before { fixtures.group_trait(display_trait) }

          it 'is the group scope' do
            expect(subject).to eq 'group'
          end
        end

        context 'when the display trait is not an existing group trait' do
          xit 'is the user scope' do
            expect(subject).to eq 'user'
          end
        end
      end
    end
  end
end
