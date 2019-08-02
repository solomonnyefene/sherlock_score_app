require 'rails_helper'

RSpec.describe User do
  it { should have_many :accounts_users }
  it { should have_many(:accounts).through(:accounts_users) }
  it { should have_many(:products).through(:accounts) }
  it { should have_one(:default_score) }

  it { should validate_presence_of :email }
end
