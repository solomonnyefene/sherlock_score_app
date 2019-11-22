class User < ApplicationRecord
  devise :database_authenticatable,
         :doorkeeper,
         :invitable,
         :lockable,
         :recoverable,
         :registerable,
         :rememberable,
         :timeoutable,
         :trackable,
         :validatable

  has_many :access_grants,
           class_name: 'Doorkeeper::AccessGrant',
           foreign_key: :resource_owner_id,
           dependent: :delete_all

  has_many :access_tokens,
           class_name: 'Doorkeeper::AccessToken',
           foreign_key: :resource_owner_id,
           dependent: :delete_all

  has_many :accounts_users
  has_many :accounts, through: :accounts_users
  has_many :products, through: :accounts

  has_one :default_score

  validates :email, presence: true

  def self.from_omniauth(auth)
    where(email: auth.info.email).first_or_create do |user|
      user.password = Devise.friendly_token[0, 20]
      user.name = auth.info.name
      user.skip_confirmation!
    end
  end

  def first_name
    name.blank? ? "" : name.split(" ")[0]
  end

  def flipper_id
    "User:#{id}"
  end

  def last_name
    name.blank? ? "" : name.split(" ")[1] || ""
  end

  def self.owner_of_account(account_id)
    AccountsUser.find_by(accounts_users: { account_id: account_id, role: :owner })&.user
  end
end
