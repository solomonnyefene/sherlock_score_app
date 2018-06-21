class DefaultSegments
  attr_reader :score_id

  def initialize(score_id)
    @score_id = score_id
  end

  def find(id)
    all.find { |s| s[:id] === id }
  end

  def all
    [
      most_engaged,
      engaged,
      passive,
      least_engaged,
      red_hot,
      ice_cold,
      most_engaged_accounts,
      engaged_accounts,
      passive_accounts,
      least_engaged_accounts
    ]
  end

  def most_engaged
    {
      id: 1,
      name: 'Most Engaged',
      kind: 'default',
      filter_definition: {
        scope: 'user',
        type: 'and',
        operands: [
          {
            type: 'score',
            negate: false,
            comparison_mode: 'greater_than',
            comparison_string: '75',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end

  def engaged
    {
      id: 2,
      name: 'Engaged',
      kind: 'default',
      filter_definition: {
        scope: 'user',
        type: 'and',
        operands: [
          {
            type: 'score',
            negate: false,
            comparison_mode: 'greater_than',
            comparison_string: '50',
            score_id: score_id
          },
          {
            type: 'score',
            negate: false,
            comparison_mode: 'less_than_or_equal_to',
            comparison_string: '75',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end

  def passive
    {
      id: 3,
      name: 'Passive',
      kind: 'default',
      filter_definition: {
        scope: 'user',
        type: 'and',
        operands: [
          {
            type: 'score',
            negate: false,
            comparison_mode: 'greater_than',
            comparison_string: '25',
            score_id: score_id
          },
          {
            type: 'score',
            negate: false,
            comparison_mode: 'less_than_or_equal_to',
            comparison_string: '50',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end

  def least_engaged
    {
      id: 4,
      name: 'Least Engaged',
      kind: 'default',
      filter_definition: {
        scope: 'user',
        type: 'and',
        operands: [
          {
            type: 'score',
            negate: false,
            comparison_mode: 'less_than_or_equal_to',
            comparison_string: '25',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end

  def red_hot
    {
      id: 5,
      name: 'Red Hot 🔥',
      kind: 'default',
      filter_definition: {
        scope: 'user',
        type: 'and',
        operands: [
          {
            type: 'score_trend',
            negate: false,
            comparison_mode: 'greater_than_or_equal_to',
            comparison_string: '25',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end

  def ice_cold
    {
      id: 6,
      name: 'Ice Cold ❄️',
      kind: 'default',
      filter_definition: {
        scope: 'user',
        type: 'and',
        operands: [
          {
            type: 'score_trend',
            negate: true,
            comparison_mode: 'greater_than_or_equal_to',
            comparison_string: '25',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end

  def most_engaged_accounts
    {
      id: 7,
      name: 'Account - Most Engaged',
      kind: 'default',
      filter_definition: {
        scope: 'account',
        type: 'and',
        operands: [
          {
            type: 'score',
            negate: false,
            comparison_mode: 'greater_than',
            comparison_string: '75',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end

  def engaged_accounts
    {
      id: 8,
      name: 'Account - Engaged',
      kind: 'default',
      filter_definition: {
        scope: 'account',
        type: 'and',
        operands: [
          {
            type: 'score',
            negate: false,
            comparison_mode: 'greater_than',
            comparison_string: '50',
            score_id: score_id
          },
          {
            type: 'score',
            negate: false,
            comparison_mode: 'less_than_or_equal_to',
            comparison_string: '75',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end

  def passive_accounts
    {
      id: 9,
      name: 'Account - Passive',
      kind: 'default',
      filter_definition: {
        scope: 'account',
        type: 'and',
        operands: [
          {
            type: 'score',
            negate: false,
            comparison_mode: 'greater_than',
            comparison_string: '25',
            score_id: score_id
          },
          {
            type: 'score',
            negate: false,
            comparison_mode: 'less_than_or_equal_to',
            comparison_string: '50',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end

  def least_engaged_accounts
    {
      id: 10,
      name: 'Account - Least Engaged',
      kind: 'default',
      filter_definition: {
        scope: 'account',
        type: 'and',
        operands: [
          {
            type: 'score',
            negate: false,
            comparison_mode: 'less_than_or_equal_to',
            comparison_string: '25',
            score_id: score_id
          }
        ],
        version: 2,
        options: {}
      }
    }
  end
end
