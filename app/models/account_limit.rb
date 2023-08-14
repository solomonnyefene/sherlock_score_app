# == Schema Information
#
# Table name: account_limits
#
#  id                  :bigint           not null, primary key
#  account_id          :bigint           not null
#  mtu                 :integer
#  seats               :integer
#  actions             :integer
#  segments            :integer
#  scores              :integer
#  premium_actions     :boolean          default(FALSE)
#  stories             :boolean          default(FALSE)
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#  premium_connections :boolean
#
class AccountLimit < ApplicationRecord
  audited

  belongs_to :account

  validates :actions, presence: true
  validates :mtu, presence: true
  validates :scores, presence: true
  validates :seats, presence: true
  validates :segments, presence: true

  def limits
    %i(
      actions
      mtu
      premium_actions
      premium_connections
      scores
      seats
      segments
      stories
    ).each_with_object({}) do |limit, hash|
      hash[limit] = { limited: limited?(limit) }
      hash[limit][:count] = self[limit] if self[limit].is_a?(Integer)
    end
  end

  # Public: Has an account limit been reached?
  #
  #         We want a way of determining if an account limit
  #         has been reached.
  #
  #         This makes it easier for the front-end because there
  #         is a boolean value we can use to trigger the upgrade
  #         flow in case of reaching a limit.
  #
  # limit - A Symbol attribute representing the limit.
  #
  # Return Boolean
  def limited?(limit)
    return !self[limit] if self.class.columns_hash[limit.to_s].type == :boolean

    limit_count = {
      actions: -> { product.alerts.live.count },
      mtu: -> { product.query { |query| query.misc.count_all_users_within_lookback(lookback: 30) / 100 } },
      scores: -> { product.scores.count },
      seats: -> { account.users.count },
      segments: -> { product.segments.custom.count }
    }

    limit_count[limit].call >= self[limit]
  end

  private

    def product
      account.products.first
    end
end
