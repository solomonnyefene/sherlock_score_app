require 'rails_helper'

RSpec.describe AccountLimit, type: :model do
  it { should belong_to :account }
end
