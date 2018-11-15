class Segment < ApplicationRecord
  VALID_SCOPES = %w[user account].freeze

  include AsynchronouslyUpdatable

  belongs_to :product
  belongs_to :score
  belongs_to :created_by_user, class_name: 'User', optional: :default?

  delegate :account, to: :product

  attribute :kind, :string, default: 'custom'

  validates :product_id, presence: true
  validates :name, presence: true
  validates :filter_definition, presence: true
  validates :scope, inclusion: { in: VALID_SCOPES }
  validate :config_conforms_to_spec, if: :config?

  before_validation :default_status_changed_at

  scope :user, -> { where(scope: 'user') }
  scope :account, -> { where(scope: 'account') }
  scope :default, -> { where(default: true) }
  scope :custom, -> { where(default: false) }

  def config
    filter_definition.to_h.deep_symbolize_keys
  end

  def config?
    config.present?
  end

  def self.create_defaults_for(score)
    [
      {
        name: 'Most Engaged',
        score_id: score.id,
        product_id: score.product.id, # Why???
        default: true,
        scope: 'user',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score',
              negate: false,
              comparison_mode: 'greater_than',
              comparison_string: '75',
              score_id: score.id
            }
          ]
        }
      },
      {
        name: 'Engaged',
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: 'user',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score',
              negate: false,
              comparison_mode: 'greater_than',
              comparison_string: '50',
              score_id: score.id
            },
            {
              type: 'score',
              negate: false,
              comparison_mode: 'less_than_or_equal_to',
              comparison_string: '75',
              score_id: score.id
            }
          ],
        }
      },
      {
        name: 'Passive',
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: 'user',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score',
              negate: false,
              comparison_mode: 'greater_than',
              comparison_string: '25',
              score_id: score.id
            },
            {
              type: 'score',
              negate: false,
              comparison_mode: 'less_than_or_equal_to',
              comparison_string: '50',
              score_id: score.id
            }
          ],
        }
      },
      {
        name: 'Least Engaged',
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: 'user',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score',
              negate: false,
              comparison_mode: 'less_than_or_equal_to',
              comparison_string: '25',
              score_id: score.id
            }
          ],
        }
      },
      {
        name: 'Red Hot 🔥',
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: 'user',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score_trend',
              negate: false,
              comparison_mode: 'greater_than_or_equal_to',
              comparison_string: '25',
              score_id: score.id
            }
          ],
        }
      },
      {
        name: 'Ice Cold ❄️',
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: 'user',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score_trend',
              negate: true,
              comparison_mode: 'greater_than_or_equal_to',
              comparison_string: '25',
              score_id: score.id
            }
          ],
        }
      },
      {
        name: 'Account - Most Engaged',
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: 'account',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score',
              negate: false,
              comparison_mode: 'greater_than',
              comparison_string: '75',
              score_id: score.id
            }
          ],
        }
      },
      {
        name: 'Account - Engaged',
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: 'account',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score',
              negate: false,
              comparison_mode: 'greater_than',
              comparison_string: '50',
              score_id: score.id
            },
            {
              type: 'score',
              negate: false,
              comparison_mode: 'less_than_or_equal_to',
              comparison_string: '75',
              score_id: score.id
            }
          ]
        }
      },
      {
        name: 'Account - Passive',
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: 'account',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score',
              negate: false,
              comparison_mode: 'greater_than',
              comparison_string: '25',
              score_id: score.id
            },
            {
              type: 'score',
              negate: false,
              comparison_mode: 'less_than_or_equal_to',
              comparison_string: '50',
              score_id: score.id
            }
          ]
        }
      },
      {
        name: 'Account - Least Engaged',
        score_id: score.id,
        product_id: score.product.id,
        default: true,
        scope: 'account',
        filter_definition: {
          type: 'and',
          operands: [
            {
              type: 'score',
              negate: false,
              comparison_mode: 'less_than_or_equal_to',
              comparison_string: '25',
              score_id: score.id
            }
          ]
        }
      },
    ].each do |default|
      create(
        status: :completed,
        status_changed_at: Time.current,
        **default
      )
    end
  end

  private

  def default_status_changed_at
    return unless new_record?
    self.status_changed_at ||= Time.current
  end

  def config_conforms_to_spec
    db = ReportingDB::Connection.new(product.reporting_database, product.timezone)
    begin
      filter_tree = FilterTree::Filter.from_type(
        db: db,
        timezone: product.timezone,
        profile_id: score_id,
        scope: scope,
        **config
      )

      if filter_tree.invalid?
        filter_tree.errors.full_messages.each do |message|
          errors.add(:base, message)
        end
      end
    ensure
      db.close
    end
  end
end
