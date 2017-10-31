module TimezoneHelper
  def timezones
    ActiveSupport::TimeZone.all.map do |timezone|
      [timezone.name, timezone.tzinfo.name]
    end
  end
end
