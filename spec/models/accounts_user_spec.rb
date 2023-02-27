# == Schema Information
#
# Table name: accounts_users
#
#  id         :bigint           not null, primary key
#  user_id    :bigint           not null
#  account_id :bigint           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  role       :integer          default("owner")
#
require 'rails_helper'

RSpec.describe AccountsUser do
  describe 'associations' do
    it { expect(subject).to belong_to :account }
    it { expect(subject).to belong_to :user }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :account_id }
    it { expect(subject).to validate_presence_of :user_id }
  end
end
