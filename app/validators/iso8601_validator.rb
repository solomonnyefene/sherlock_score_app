class Iso8601Validator < ActiveModel::EachValidator
  AMBIGUOUS_DATE = /\A\d{2}.?\d{2}.?\d{2}\z/
  MESSAGE = "must conform to ISO 8601".freeze

  def validate_each(record, attribute, value)
    if ambiguous?(value)
      record.errors.add(attribute, options[:message] || MESSAGE)
    end
  end

  private

    def ambiguous?(date)
      !iso8601?(date) || date.to_s.match(AMBIGUOUS_DATE)
    end

    def iso8601?(date)
      DateTime.iso8601(date).present?
    rescue ArgumentError
      false
    end
end
