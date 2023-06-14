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
  def name
    self[:name] || self[:email]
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
