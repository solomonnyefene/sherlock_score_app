module FilterTree
  class EngagementScoreFilter < FilterTree::Filter
    attr_reader :db, :type, :score, :comparison_mode, :comparison_score, :min, :max

    COMPARISON_MODES = %w(
      equals
      greater_than
      less_than
      greater_than_or_equal_to
      less_than_or_equal_to
      in_range
    ).freeze

    validates :type, format: { with: /\Aengagement_score\z/ }
    validates :date_range, absence: { message: 'not accepted by engagement score filter' }
    validates :comparison_mode, inclusion: { in: COMPARISON_MODES, message: "must be one of #{COMPARISON_MODES.map(&:inspect).join(', ')}" }
    validates :comparison_score, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, unless: :ranged?
    validates :min, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, if: :ranged?
    validates :max, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, if: :ranged?
    validate :range_is_valid, if: :ranged?
    validates :score, presence: true
    validate :score_is_valid, if: :score?

    def initialize(**attrs)
      if attrs[:score]
        @score = FilterTree::ScoreConfig.new(
          db: attrs[:db],
          timezone: attrs[:timezone],
          **attrs[:score]
        )
      end

      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @db = attrs[:db]
      @comparison_mode = attrs[:comparisonMode]
      @comparison_score = attrs[:comparisonScore]
      @min = attrs[:comparisonRangeMin]
      @max = attrs[:comparisonRangeMax]
    end

    def to_h
      super.merge(
        score: score&.to_h,
        comparisonMode: comparison_mode,
        comparisonScore: comparison_score,
        comparisonRangeMin: min,
        comparisonRangeMax: max
      ).compact.with_indifferent_access
    end

    private

    def score?
      @score.present?
    end

    def ranged?
      comparison_mode == 'in_range'
    end

    def score_is_valid
      return if @score.valid?

      @score.errors.full_messages.each do |message|
        errors.add(:base, message)
      end
    end

    def range_is_valid
      if min.is_a?(Integer) && max.is_a?(Integer) && min >= max
        errors.add(:min, 'must be less than max')
      end
    end
  end
end
