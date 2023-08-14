# == Schema Information
#
# Table name: segments
#
#  id                 :bigint           not null, primary key
#  product_id         :bigint
#  created_by_user_id :integer
#  name               :string(255)
#  filter_definition  :json
#  default_segment_id :integer
#  score_id           :integer          not null
#  scope              :string(255)      default("user"), not null
#  default            :boolean          default(FALSE), not null
#  status             :string(255)      default("completed"), not null
#  status_message     :text(65535)
#  status_changed_at  :datetime         not null
#  created_at         :datetime         not null
#  refreshed_at       :datetime
#  order_number       :integer          default(0)
#
class Segment < ApplicationRecord
  VALID_SCOPES = %w[user account].freeze

  include AsynchronouslyUpdatable

  belongs_to :product, touch: true
  belongs_to :score, touch: true
  belongs_to :created_by_user, class_name: "User", optional: :default?

  has_many :alerts, dependent: :destroy

  delegate :account, to: :product

  attribute :kind, :string, default: "custom"

  validates :product_id, presence: true
  validates :name, presence: true
  validates :filter_definition, presence: true
  validates :scope, inclusion: { in: VALID_SCOPES }
  validate :config_conforms_to_spec, if: :config?

  before_validation :default_status_changed_at

  scope :user, -> { where(scope: "user") }
  scope :account, -> { where(scope: "account") }
  scope :default, -> { where(default: true) }
  scope :custom, -> { where(default: false) }

  scope :with_activation_rate, -> { where('filter_definition LIKE "%activation_rate%"') }

  def config
    filter_definition.to_h.deep_symbolize_keys
  end

  def config?
    config.present?
  end

  def account_scoped?
    scope == "account"
  end

  def user_scoped?
    scope == "user"
  end

  def filter_tree
    @filter_tree ||= FilterTree::Filter.from_type(
      **config,
      timezone: product.timezone,
      profile_id: score_id,
      scope: scope,
      enable_profiling: true
    )
  end

  def self.enrich_with_reporting_db_segments(reporting_db_segments)
    all.map do |app_segment|
      reporting_db_segment = reporting_db_segments[app_segment.id]

      {
        id: app_segment.id,
        name: app_segment.name,
        default: app_segment.default?,
        order_number: app_segment.order_number,
        count: reporting_db_segment ? reporting_db_segment["count"].to_i : 0
      }
    end
  end

  def self.defaults_for(score)
    [
      {
        name: "✨ New accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              date_range: {
                type: "preset",
                preset: "score_lookback"
              },
              score_id: score.id,
              type: "signed_up_at"
            }
          ]
        }
      },
      {
        name: "Most engaged - accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than_or_equal_to",
              score_id: score.id,
              comparison_string: 75,
              type: "score"
            }
          ]
        }
      },
      {
        name: "Slightly engaged - accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than_or_equal_to",
              score_id: score.id,
              comparison_string: 50,
              type: "score"
            },
            {
              negate: false,
              comparison_mode: "less_than",
              score_id: score.id,
              comparison_string: 75,
              type: "score"
            }
          ]
        }
      },
      {
        name: "Passive - accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than_or_equal_to",
              score_id: score.id,
              comparison_string: 25,
              type: "score"
            },
            {
              negate: false,
              comparison_mode: "less_than",
              score_id: score.id,
              comparison_string: 50,
              type: "score"
            }
          ]
        }
      },
      {
        name: "Least engaged - accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than",
              score_id: score.id,
              comparison_string: 0,
              type: "score"
            },
            {
              negate: false,
              comparison_mode: "less_than",
              score_id: score.id,
              comparison_string: 25,
              type: "score"
            }
          ]
        }
      },
      {
        name: "🔥 Red hot accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than_or_equal_to",
              score_id: score.id,
              comparison_string: 10,
              type: "score_trend"
            }
          ]
        }
      },
      {
        name: "❄️ Ice cold accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: true,
              comparison_mode: "greater_than",
              score_id: score.id,
              comparison_string: 10,
              type: "score_trend"
            }
          ]
        }
      },
      {
        name: "🚨 Recently inactive",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              date_range: {
                type: "between",
                date: "-P60D/-P30D"
              },
              score_id: score.id,
              type: "last_active"
            }
          ]
        }
      },
      {
        name: "Mature accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              date_range: {
                type: "before",
                date: "-P180D"
              },
              type: "signed_up_at"
            }
          ]
        }
      },
      {
        name: "Multi-user accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              score_id: score.id,
              ambit: "total",
              comparison_mode: "greater_than",
              comparison_string: "1",
              type: "count"
            }
          ]
        }
      },
      {
        name: "Active today",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              date_range: {
                type: "preset",
                preset: "today"
              },
              score_id: score.id,
              type: "last_active"
            }
          ]
        }
      },
      {
        name: "Activated accounts",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "account",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              score_id: score.id,
              comparison_mode: "equals",
              comparison_string: 100,
              type: "activation_rate"
            }
          ]
        }
      },
      {
        name: "✨ New users",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              date_range: {
                type: "preset",
                preset: "score_lookback"
              },
              score_id: score.id,
              type: "signed_up_at"
            }
          ]
        }
      },
      {
        name: "Most engaged",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than_or_equal_to",
              score_id: score.id,
              comparison_string: 75,
              type: "score"
            }
          ]
        }
      },
      {
        name: "Slightly engaged",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than_or_equal_to",
              score_id: score.id,
              comparison_string: 50,
              type: "score"
            },
            {
              negate: false,
              comparison_mode: "less_than",
              score_id: score.id,
              comparison_string: 75,
              type: "score"
            }
          ]
        }
      },
      {
        name: "Passive",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than_or_equal_to",
              score_id: score.id,
              comparison_string: 25,
              type: "score"
            },
            {
              negate: false,
              comparison_mode: "less_than",
              score_id: score.id,
              comparison_string: 50,
              type: "score"
            }
          ]
        }
      },
      {
        name: "Least engaged",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than",
              score_id: score.id,
              comparison_string: 0,
              type: "score"
            },
            {
              negate: false,
              comparison_mode: "less_than",
              score_id: score.id,
              comparison_string: 25,
              type: "score"
            }
          ]
        }
      },
      {
        name: "🚨 Recently inactive",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              date_range: {
                type: "between",
                date: "-P60D/-P30D"
              },
              score_id: score.id,
              type: "last_active"
            }
          ]
        }
      },
      {
        name: "🔥 Red hot",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              comparison_mode: "greater_than_or_equal_to",
              score_id: score.id,
              comparison_string: 10,
              type: "score_trend"
            }
          ]
        }
      },
      {
        name: "❄️ Ice cold",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: true,
              comparison_mode: "greater_than",
              score_id: score.id,
              comparison_string: 10,
              type: "score_trend"
            }
          ]
        }
      },
      {
        name: "Mature users",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              date_range: {
                type: "before",
                date: "-P180D"
              },
              type: "signed_up_at"
            }
          ]
        }
      },
      {
        name: "Active today",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              date_range: {
                type: "preset",
                preset: "today"
              },
              score_id: score.id,
              type: "last_active"
            }
          ]
        }
      },
      {
        name: "Activated users",
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: "user",
        filter_definition: {
          type: "and",
          operands: [
            {
              negate: false,
              score_id: score.id,
              comparison_mode: "equals",
              comparison_string: 100,
              type: "activation_rate"
            }
          ]
        }
      }
    ]
  end

  def self.create_defaults_for(score)
    defaults_for(score).each do |default|
      create(**default)
    end
  end

  private

    def default_status_changed_at
      return unless new_record?
      self.status_changed_at ||= Time.current
    end

    def config_conforms_to_spec
      if filter_tree.invalid?
        filter_tree.errors.full_messages.each do |message|
          errors.add(:base, message)
        end
      elsif !filter_tree.is_a?(FilterTree::LogicalOperator)
        # the top-level filter tree node *must* be a LogicalOperator (And/Or), as this
        # class is responsible for profile user and user/group blacklist masking
        errors.add(:base, "Invalid top-level filter type")
      end
    end
end
