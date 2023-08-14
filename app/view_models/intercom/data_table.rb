module Intercom
  # Public: Renders an Array of Hashes as a data table in the Intercom Inbox
  #         format.
  #
  #         We use an Array in order to preserve the order in which to render
  #         the fields of the table.
  #
  #         Each entry in the Array is a Hash in order for us to have the
  #         flexibility of passing an optional type in there.
  #
  #         We have a fixed set of value formats that we use, either a percentage,
  #         an Integer, a Float and a representation of a unit over time (ie. 1/7 days).
  #
  #         Intercom::DataTable.new([{ score: 83 }]).render
  class DataTable < Base
    def initialize(object)
      raise InvalidType unless object&.kind_of?(Array)
      @object = object
    end

    def render
      {
        type: "data-table",
        items: items
      }
    end

    private

      attr_accessor :object

      def items
        object.map do |entry|
          record = entry.to_a.flatten
          FieldValue.new(key: record[0], value: record[1]).render
        end
      end
  end

  class FieldValue
    def initialize(key:, value:)
      @key = key.to_s.titleize
      @value = value
    end

    def render
      {
        type: "field-value",
        field: key,
        value: value.to_s
      }
    end

    private

      attr_accessor :key, :value
  end
end
