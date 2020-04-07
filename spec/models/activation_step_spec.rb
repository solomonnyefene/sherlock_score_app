require 'rails_helper'

RSpec.describe ActivationStep, type: :model do
  it { should belong_to :activation }
end
