module FilterTree
  class NullFilter
    include ActiveModel::Validations

    # the type attribute is intentionally never set, the NullFilter class is
    # reserved for filters that do not specify a type, to prevent ArgumentErrors
    attr_reader :type

    validates :type, presence: true
  end
end
