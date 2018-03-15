class DefaultSegments
  attr_reader :score_id

  def initialize(score_id)
    @score_id = score_id
  end

  def find(id)
    all.find { |s| s.id === id }
  end

  def all
    [
      most_engaged,
      engaged,
      passive,
      least_engaged,
      red_hot,
      ice_cold
    ]
  end

  def most_engaged
    Segment.new({
      id: 0,
      name: 'Most Engaged',
      kind: 'default',
      filter_definition: {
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
    })
  end

  def engaged
    Segment.new({
      id: 1,
      name: 'Engaged',
      kind: 'default',
      filter_definition: {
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
    })
  end

  def passive
    Segment.new({
      id: 2,
      name: 'Passive',
      kind: 'default',
      filter_definition: {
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
    })
  end

  def least_engaged
    Segment.new({
      id: 3,
      name: 'Least Engaged',
      kind: 'default',
      filter_definition: {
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
    })
  end

  def red_hot
    Segment.new({
      id: 4,
      name: 'Red Hot 🔥',
      kind: 'default',
      filter_definition: {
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
    })
  end

  def ice_cold
    Segment.new({
      id: 5,
      name: 'Ice Cold ❄️',
      kind: 'default',
      filter_definition: {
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
    })
  end
end
