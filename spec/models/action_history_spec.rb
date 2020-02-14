require 'rails_helper'

RSpec.describe ActionHistory, type: :model do
  it { should belong_to(:alert) }
end
