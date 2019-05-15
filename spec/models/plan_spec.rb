require 'rails_helper'

RSpec.describe Plan, type: :model do
  it 'requires a name' do
    plan = Plan.new
    plan.valid?
    expect(plan.errors.full_messages).to include("Name can't be blank")
  end
end
