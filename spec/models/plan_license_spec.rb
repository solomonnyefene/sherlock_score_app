require 'rails_helper'

RSpec.describe PlanLicense, type: :model do
  it { should belong_to :pricing_plan }
end
