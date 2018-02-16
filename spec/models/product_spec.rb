require 'rails_helper'

RSpec.describe Product do
  describe 'associations' do
    it { expect(subject).to belong_to :account }
    it { expect(subject).to have_many :scores }
    it { expect(subject).to have_many :connections }
    it { expect(subject).to have_many :segments }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :account_id }
    it { expect(subject).to validate_presence_of :km_product_id }
    it { expect(subject).to validate_presence_of :km_auth_token }
    it { expect(subject).to validate_presence_of :reporting_database }
    it { expect(subject).to validate_presence_of :km_key }
    it { expect(subject).to validate_presence_of :timezone }
  end
end
