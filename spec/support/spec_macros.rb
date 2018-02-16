module SpecMacros
  include Tokenable
  include ReportingDBMacros

  def self.included(base)
    base.after(:each) { truncate! }
    base.after(:suite) { close! }
  end
end
