class User < ApplicationRecord
  devise :invitable, :database_authenticatable, :registerable,
         :recoverable, :rememberable, :trackable, :validatable,
         :lockable, :timeoutable

  has_many :accounts_users
  has_many :accounts, through: :accounts_users
  has_many :products, through: :accounts

  validates :email, presence: true

  def first_name
    self.name.blank? ? "" : self.name.split(" ")[0]
  end

  def last_name
    self.name.blank? ? "" : self.name.split(" ")[1] || ""
  end

  def self.owner_of_account(account_id)
    joins(:accounts_user).find_by(accounts_users: { account_id: account_id, role: :owner })
  end
end
