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
           class_name: "Doorkeeper::AccessGrant",
           foreign_key: :resource_owner_id,
           dependent: :delete_all

  has_many :access_tokens,
           class_name: "Doorkeeper::AccessToken",
           foreign_key: :resource_owner_id,
           dependent: :delete_all

  has_many :accounts_users
  has_many :accounts, through: :accounts_users
  has_many :connection_authorizations, dependent: :destroy
  has_many :products, through: :accounts
  delegate :user_permissions, to: :accounts_users

  has_one :default_score, dependent: :destroy
  has_one :email_signature, dependent: :destroy

  validates :email, presence: true

  after_invitation_accepted :increment_subscription
  has_many :score_permissions, class_name: "ScoreUserPermission"
  after_save :generate_score_permissions

  def self.from_omniauth(auth)
    where(email: auth.info.email).first_or_create do |user|
      user.password = Devise.friendly_token[0, 20]
      user.name = auth.info.name
    end
  end

  def display_name
    return "#{name} (#{email})" if name.present?
    email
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
  
  def permissions(account)
    self.accounts_users.where(account: account).first&.user_permissions || []
  end

  def as_json(options={})
    super.merge(score_permissions: self.score_permissions)
  end

  def generate_score_permissions
    self.products.each do |product|
          product.scores.each do |score| 
            next if self.score_permissions.where(score: score).present?
            permission = self.score_permissions.create(no_access: false, view_profile: false, view_edit_profile: true, score: score )
          end
      
    end  
  end

  def score_permissions_hash
    score_hash = Hash.new
    self.score_permissions.each do |score_permission|
      score_hash[score_permission.score_id] =  score_permission
    end
  return score_hash
  end

  private

  def increment_subscription
    account = accounts.last
    seat_subscription = account
      .subscription
      .subscription_items
      .where("stripe_plan_id LIKE ?", "%seats%")
      .last
    return unless seat_subscription
    Stripe::SubscriptionItem.update(
      seat_subscription.stripe_id,
      quantity: account.users.where(invitation_token: nil).count,
    )
  end
  
end
