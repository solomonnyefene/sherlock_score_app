module FilterTree
  module Period
    class Base
      include ActiveModel::Validations

      TYPES = %w(before after between on preset).freeze
      PRESETS = %w(today yesterday this_month_to_date ever score_lookback).freeze
      LAST_X_DAYS = /\Alast_(\d+)_days/i
      UPCOMING_X_DAYS = /\Aupcoming_(\d+)_days/i
      ALL_PRESETS = PRESETS + [LAST_X_DAYS, UPCOMING_X_DAYS]
      REQUIRES_DATE = %w(before after between on).freeze
      DATE_WITHOUT_TIME = /\A\d{4}-\d{2}-\d{2}\z/

      validates :type, inclusion: {
        in: TYPES,
        message: "must be one of #{TYPES.map(&:inspect).join(', ')}"
      }
      validates :date, presence: true, if: :requires_date?
      validates :preset, inclusion: {
        in: PRESETS,
        message: "must be one of #{ALL_PRESETS.map(&:inspect).join(', ')}"
      }, if: :preset?

      validate :duration_not_in_future, if: :requires_date?

      validates :score_id, presence: true, numericality: { only_integer: true }, if: :score_lookback?

      attr_reader :type, :date, :preset, :timezone, :score_id

      def initialize(type: nil, date: nil, preset: nil, timezone: nil, score_id: nil, **_attrs)
        @type = type
        @date = date
        @preset = preset
        @timezone = timezone
        @score_id = _attrs[:profile_id]
      end

      def to_h
        {
          type: type,
          preset: preset,
          date: date,
          dateRangeId: "custom",
          startDate: start_date.iso8601,
          endDate: end_date.iso8601
        }.compact.with_indifferent_access
      end

      def to_sql
        zero = now.to_date
        days_ago_min = (zero - end_date.to_date).to_i
        days_ago_max = (zero - start_date.to_date).to_i

        "BETWEEN #{days_ago_min} AND #{days_ago_max}"
      end

      def to_timestamp_sql
        "BETWEEN #{start_date.to_i * 1000} AND #{end_date.to_i * 1000}"
      end

      private

        def now
          Time.use_zone(timezone) { Time.current }
        end

        def no_timestamp?(given_date)
          given_date.to_s.match(DATE_WITHOUT_TIME).present?
        end

        def rolling?
          date.to_s.starts_with?("-P")
        end

        def future_duration?
          date.to_s.starts_with?("P")
        end

        def duration_not_in_future
          if future_duration?
            errors.add(:duration, 'must be in the past (e.g. "-P2D")')
          end
        end

        def requires_date?
          REQUIRES_DATE.include?(type)
        end

        def preset?
          type == "preset" && !preset.to_s.match(LAST_X_DAYS) && !preset.to_s.match(UPCOMING_X_DAYS)
        end

        def ever?
          preset? && preset == "ever"
        end

        def score_lookback?
          preset? && preset == "score_lookback"
        end

        def last_x_days?
          type == "preset" && preset.to_s.match(LAST_X_DAYS)
        end

        def upcoming_x_days?
          type == "preset" && preset.to_s.match(UPCOMING_X_DAYS)
        end

        def relative_date
          now.advance(ISO8601::Duration.new(date).atoms)
        end

        def duration?
          ISO8601::Duration.new(date.to_s).present?
        rescue ISO8601::Errors::UnknownPattern
          false
        end

        def iso8601?(timestamp)
          DateTime.iso8601(timestamp).present?
        rescue ArgumentError
          false
        end
    end
  end
end
