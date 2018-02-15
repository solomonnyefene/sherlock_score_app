require_relative 'reporting_db_macros'

module FeatureMacros
  include Warden::Test::Helpers
  include ReportingDBMacros

  def self.included(base)
    base.before(:each) { Warden.test_mode! }
    base.after(:each) do
      Warden.test_reset!
      truncate!
    end
  end

  def sign_in(user)
    user ||= create(:user)
    user.confirm

    login_as(user, scope: warden_scope(user))
  end

  def sign_out(resource)
    logout(warden_scope(resource))
  end

  private

  def warden_scope(resource)
    resource.class.name.underscore.to_sym
  end
end
