class DurationValidator < ActiveModel::EachValidator
  MESSAGE = "must conform to ISO 8601 duration".freeze

  def validate_each(record, attribute, value)
    unless duration?(value)
      record.errors.add(attribute, options[:message] || MESSAGE)
    end
  end

  private

    def duration?(date)
      ISO8601::Duration.new(date.to_s).present?
    rescue ISO8601::Errors::UnknownPattern
      false
    end
end
