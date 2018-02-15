module FilterTree
  class NonfilterCalculation
    include ActiveModel::Validations
    include ParamConversion

    attr_reader :db, :subject

    def initialize(db:, **subject)
      @db = db
      @subject = subject
    end

    def to_h
      subject.compact.with_indifferent_access
    end

    def self.from_type(attrs)
      new(attrs)
    end
  end
end
