require 'rails_helper'

RSpec.describe Account do
  describe 'associations' do
    it { expect(subject).to have_many :products }
    it { expect(subject).to have_many :accounts_users }
    it { expect(subject).to have_many(:users).through(:accounts_users) }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :km_account_id }
  end
end
