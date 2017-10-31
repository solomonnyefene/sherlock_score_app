require 'rails_helper'

RSpec.describe User do
  describe 'associations' do
    it { expect(subject).to have_many :accounts_users }
    it { expect(subject).to have_many(:accounts).through(:accounts_users) }
    it { expect(subject).to have_many(:products).through(:accounts) }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :email }
  end
end
