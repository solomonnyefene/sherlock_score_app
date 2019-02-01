class ConnectionAuthorization < ApplicationRecord
  belongs_to :product
  belongs_to :user

  has_many :connections, :dependent => :destroy

  delegate :account, to: :product

  validates :integration, presence: true
  validates :product, presence: true
  validates :user, presence: true

  def self.for_team_id(team_id)
    where('JSON_EXTRACT(metadata, "$.team_id") = ?', team_id)
  end
end
