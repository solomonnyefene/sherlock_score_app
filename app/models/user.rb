class User < ApplicationRecord
  devise :invitable, :database_authenticatable, :registerable,
         :recoverable, :rememberable, :trackable, :validatable,
         :lockable, :timeoutable, :invite_for => 2.weeks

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
end
