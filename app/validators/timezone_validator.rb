class TimezoneValidator < ActiveModel::EachValidator
  MESSAGE = "must be a valid timezone".freeze

  def validate_each(record, attribute, value)
    unless timezone?(value)
      record.errors.add(attribute, options[:message] || MESSAGE)
    end
  end

  private

    def timezone?(value)
      value.present? && !ActiveSupport::TimeZone.new(value).nil?
    end
end
