require_relative './reporting_db_macros.rb'
require_relative './sql_macros.rb'

module SpecMacros
  include ReportingDBMacros
  include SQLMacros

  def self.included(base)
    base.after(:each) { truncate! }
  end
end
