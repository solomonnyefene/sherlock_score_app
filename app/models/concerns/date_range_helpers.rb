module DateRangeHelpers
  VALID_RANGE_IDS = %w(
    any_time
    today
    yesterday
    last_month
    last_quarter
    last_7_days
    last_30_days
    last_90_days
    this_month_to_date
    last_month_to_date
    this_quarter_to_date
    start_of_quarter
    start_of_last_quarter
    last_quarter_to_date
  ).freeze

  def date_range_for(range_id, timezone = 'UTC')
    if VALID_RANGE_IDS.include?(range_id)
      send(range_id, timezone)
    else
      raise ArgumentError, "Invalid date_range: #{range_id.inspect}"
    end
  end

  def any_time(timezone = 'UTC')
    Time.use_zone(timezone) do
      min = Time.zone.at(0)
      max = Time.current
      min..max
    end
  end

  def today(timezone = 'UTC')
    Time.use_zone(timezone) do
      interval_from(0.days.ago.beginning_of_day, 0.days.ago.end_of_day)
    end
  end

  def yesterday(timezone = 'UTC')
    last_n_days(1, timezone)
  end

  def last_7_days(timezone = 'UTC')
    last_n_days(7, timezone)
  end

  def last_30_days(timezone = 'UTC')
    last_n_days(30, timezone)
  end

  def last_90_days(timezone = 'UTC')
    last_n_days(90, timezone)
  end

  def last_n_days(n, timezone = 'UTC', include_today: false)
    Time.use_zone(timezone) do
      end_at = (include_today ? 0 : 1).days.ago.end_of_day
      interval_from(n.days.ago.beginning_of_day, end_at)
    end
  end
  def upcoming_n_days(n, timezone = 'UTC', include_today: false)
    Time.use_zone(timezone) do
      start_at = (include_today ? 0 : 1).days.ago.end_of_day
      interval_from(start_at, n.days.from_now.beginning_of_day)
    end
  end

  def this_month_to_date(timezone = 'UTC')
    Time.use_zone(timezone) do
      interval_from(0.months.ago.beginning_of_month, 0.days.ago.end_of_day)
    end
  end

  def last_month(timezone = 'UTC')
    Time.use_zone(timezone) do
      interval_from(1.month.ago.beginning_of_month, 1.month.ago.end_of_month)
    end
  end

  def last_month_to_date(timezone = 'UTC')
    Time.use_zone(timezone) do
      interval_from(1.month.ago.beginning_of_month, 1.month.ago.end_of_day)
    end
  end

  def this_quarter_to_date(timezone = 'UTC')
    Time.use_zone(timezone) do
      interval_from(start_of_quarter(timezone), 0.days.ago.end_of_day)
    end
  end

  def last_quarter(timezone = 'UTC')
    Time.use_zone(timezone) do
      interval_from(start_of_last_quarter(timezone), start_of_last_quarter(timezone).end_of_quarter)
    end
  end

  def last_quarter_to_date(timezone = 'UTC')
    Time.use_zone(timezone) do
      interval_from(start_of_last_quarter(timezone), 0.days.ago.last_quarter.end_of_day)
    end
  end

  def start_of_quarter(timezone = 'UTC')
    Time.use_zone(timezone) do
      0.days.ago.beginning_of_quarter
    end
  end

  def start_of_last_quarter(timezone = 'UTC')
    start_of_quarter(timezone).yesterday.beginning_of_quarter
  end

  def interval_from(start_at, end_at = 1.day.ago.end_of_day)
    start_at..end_at
  end

  module_function(*DateRangeHelpers.instance_methods)
end
