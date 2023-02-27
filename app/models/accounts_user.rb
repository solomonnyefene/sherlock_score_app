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
class AccountsUser < ApplicationRecord
  enum role: [:owner, :member, :manager]
  

  belongs_to :account
  belongs_to :user
  # belongs_to :role

  validates :user_id, presence: true
  validates :account_id, presence: true
  validates :role, presence: true
  # has_and_belongs_to_many :user_permissions
  belongs_to :user_role,  foreign_key: :role, primary_key: :name
  delegate :user_permissions, to: :user_role

  # def role_name
  #   return self.role.name if self.role
  #   return Role.find_by_name("member").name
  # end

  # def role
  # end

  # def role_id
  #   Role.find_by_name(self.role)
  # end
end
