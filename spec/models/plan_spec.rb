# == Schema Information
#
# Table name: plans
#
#  id          :bigint           not null, primary key
#  name        :string(255)
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  live_at     :datetime
#  description :text(65535)
#
require 'rails_helper'

RSpec.describe Plan, type: :model do
  it { should validate_presence_of(:name) }
  it { should validate_uniqueness_of :name }
end
