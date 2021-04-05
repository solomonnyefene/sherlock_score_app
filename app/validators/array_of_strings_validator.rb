class ArrayOfStringsValidator < ActiveModel::EachValidator
  def validate_each(record, attribute, value)
    unless value.is_a?(Array) && value.all? { |item| item.is_a?(String) }
      record.errors.add(attribute, options[:message] || 'is not an array of strings')
    end
  end
end
