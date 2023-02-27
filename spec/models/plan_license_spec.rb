# == Schema Information
#
# Table name: plan_licenses
#
#  id                  :bigint           not null, primary key
#  pricing_plan_id     :bigint           not null
#  threshold           :integer
#  name                :string(255)
#  stripe_plan_id      :string(255)
#  unit_price_in_cents :string(255)
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#
require 'rails_helper'

RSpec.describe PlanLicense, type: :model do
  it { should belong_to :pricing_plan }
end
