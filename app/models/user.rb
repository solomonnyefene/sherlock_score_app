class User < ApplicationRecord
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :trackable, :validatable,
         :confirmable, :lockable, :timeoutable

  has_many :accounts_users
  has_many :accounts, through: :accounts_users
  has_many :products, through: :accounts

  validates :email, presence: true
end
