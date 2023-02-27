# == Schema Information
#
# Table name: users
#
#  id                     :bigint           not null, primary key
#  email                  :string(255)      default(""), not null
#  encrypted_password     :string(255)      default(""), not null
#  reset_password_token   :string(255)
#  reset_password_sent_at :datetime
#  remember_created_at    :datetime
#  sign_in_count          :integer          default(0), not null
#  current_sign_in_at     :datetime
#  last_sign_in_at        :datetime
#  current_sign_in_ip     :string(255)
#  last_sign_in_ip        :string(255)
#  confirmation_token     :string(255)
#  confirmed_at           :datetime
#  confirmation_sent_at   :datetime
#  unconfirmed_email      :string(255)
#  failed_attempts        :integer          default(0), not null
#  unlock_token           :string(255)
#  locked_at              :datetime
#  created_at             :datetime         not null
#  updated_at             :datetime         not null
#  name                   :string(255)
#  company                :string(255)
#  role                   :string(255)
#  invitation_token       :string(255)
#  invitation_created_at  :datetime
#  invitation_sent_at     :datetime
#  invitation_accepted_at :datetime
#  invitation_limit       :integer
#  invited_by_type        :string(255)
#  invited_by_id          :bigint
#  invitations_count      :integer          default(0)
#  admin                  :boolean          default(FALSE), not null
#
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
