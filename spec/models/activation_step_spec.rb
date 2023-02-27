# == Schema Information
#
# Table name: activation_steps
#
#  id            :bigint           not null, primary key
#  filter        :json
#  activation_id :bigint           not null
#  description   :json
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  active_at     :datetime
#
require 'rails_helper'

RSpec.describe ActivationStep, type: :model do
  it { should belong_to :activation }
end
