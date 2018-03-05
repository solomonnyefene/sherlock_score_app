require_relative './reporting_db_macros.rb'

module SpecMacros
  include Tokenable
  include ReportingDBMacros

  def self.included(base)
    base.after(:each) do
      truncate!
      close!
    end
  end
end
