require 'rails_helper'

RSpec.describe ActivationBlock, type: :model do
  it { should belong_to :activation }
end
