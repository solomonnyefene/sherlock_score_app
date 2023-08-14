# == Schema Information
#
# Table name: scores
#
#  id                :bigint           not null, primary key
#  product_id        :bigint           not null
#  config            :json
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  name              :string(255)
#  lookback          :integer          not null
#  filter            :json
#  status            :string(255)      default("completed"), not null
#  status_message    :text(65535)
#  status_changed_at :datetime         not null
#  last_refreshed_at :datetime
#
class Score < ApplicationRecord
  require "active_support/core_ext/numeric/time"
  VALID_LOOKBACKS = [1, 7, 30].freeze

  audited

  belongs_to :product

  has_many :activations, dependent: :destroy
  has_many :alerts, dependent: :destroy
  has_many :connections, dependent: :destroy
  has_many :default_scores, dependent: :destroy
  has_many :segments, dependent: :destroy

  has_many :score_user_permissions
  has_many :users, through: :score_user_permissions
  has_many :refreshes

  delegate :account, to: :product
  validate :account_limit?, on: :create
  validate :config_conforms_to_spec, if: :config?
  validates :lookback,
            inclusion: {
              in: VALID_LOOKBACKS,
              message: "must be one of #{VALID_LOOKBACKS.join(", ")}",
            }
  validates :product, presence: true

  include AsynchronouslyUpdatable

  after_create :generate_permissions

  attr_accessor :actives,
                :average_activation_rate,
                :average_adoption_rate,
                :average_score,
                :frequency

  def config?
    config.present?
  end

  def config_hash
    config.to_h.deep_symbolize_keys
  end

  def events
    event_weights.map { |event_weight| event_weight[:filter][:event] }
  end

  def event_weights
    config_hash[:event_weights].to_a
  end

  def filter_tree
    return unless filter.present?

    @filter_tree ||= FilterTree::Filter.from_type(
      timezone: product.timezone,
      scope: "user",
      **filter.to_h.deep_symbolize_keys,
    )
  end

  def default_for?(user)
    default_scores.exists?(user: user)
  end

  def generate_permissions
    self.account.users.each do |user|
      next if user.score_permissions.where(score: self).present?
      permission = user.score_permissions.create(no_access: false, view_profile: false, view_edit_profile: true, score: self)
    end
  end

  def duplicate
    new_score = self.dup
    new_name = "Copy of #{self.name}"
    if Score.find_by_name(new_name).present?
      number = new_name.scan(/\d+/).pop.to_i
      new_name += " - #{number + 1}"
    end

    new_score.name = new_name
    if new_score.save
      new_score.reload.activations << self.activations.map(&:duplicate)
      new_score.connections << self.connections.map(&:dup)
    end
    return new_score
  end

  def notify_of_delay
    message = { text: "Delayed Score Refresh\nScore: #{self.name} \nID: #{self.id} -#{self.admin_url}\nProduct: #{self.product.product_name} - #{self.product.admin_url}\nLast Refreshed: #{self.last_refreshed_at} - #{(Time.now - self.last_refreshed_at).to_i}" }.to_json
    Faraday.post(ENV["SHERLOCK_NOTIFICATIONS_URL"], message)
  end

  def self.notify_no_delays
    message = { text: "*No Delayed Scores :tada:*\nAll Scores are Fully Caught up\nTime: #{Time.now}}" }.to_json
    Faraday.post(ENV["SHERLOCK_NOTIFICATIONS_URL"], message)
  end

  def admin_url
    return "#{ENV["APP_ROOT"]}/admin/scores/#{self.id}"
  end

  private

    delegate :account_limit, to: :account

    def account_limit?
      errors.add(:limit, "has been reached. Please upgrade your plan") if
        product && account_limit&.scores && product.scores.count >= account_limit.scores
    end

    def config_conforms_to_spec
      filter_tree = FilterTree::ScoreConfig.new(
        timezone: product.timezone,
        **config_hash,
      )
      return if filter_tree.valid?

      filter_tree.errors.full_messages.each do |message|
        errors.add(:base, message)
      end
    end
end
