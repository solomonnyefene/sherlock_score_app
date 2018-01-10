require 'rails_helper'

RSpec.describe Product do
  describe 'associations' do
    it { expect(subject).to belong_to :account }
    it { expect(subject).to have_many :scores }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :account_id }
    it { expect(subject).to validate_presence_of :km_product_id }
    it { expect(subject).to validate_presence_of :km_auth_token }
  end

  describe '#to_logfmt' do
    subject { build_stubbed(:product) }

    it 'converts the product to a string that includes the ID and KM product ID' do
      expect(subject.to_logfmt).to eq "product_id=#{subject.id} km_product_id=#{subject.km_product_id}"
    end
  end
end
