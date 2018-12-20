require_relative './reporting_db_macros.rb'

module SpecMacros
  include ReportingDBMacros

  def self.included(base)
    base.after(:each) { truncate! }
  end
end
