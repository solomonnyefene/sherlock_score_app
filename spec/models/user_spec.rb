require 'rails_helper'

RSpec.describe User do
  it { should have_many :accounts_users }
  it { should have_many(:accounts).through(:accounts_users) }
  it { should have_many(:products).through(:accounts) }
  it { should have_one(:default_score) }
  it { should have_one(:email_signature) }

  it { should validate_presence_of :email }

  describe '#display_name' do
    let(:user) { build :user }

    subject { user.display_name }

    describe 'with only an email' do
      it { should eq user.email }
    end

    describe 'with a name' do
      let(:user) { build :user, name: 'Example' }

      it { should eq "Example (#{user.email})" }
    end
  end
end
