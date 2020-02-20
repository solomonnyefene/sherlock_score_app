require 'rails_helper'

RSpec.describe Segment, type: :model do
  it { should belong_to :product }
  it { should belong_to :score }
end
