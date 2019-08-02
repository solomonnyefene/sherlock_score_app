require 'rails_helper'

RSpec.describe DefaultScore, type: :model do
  it { should belong_to :score }
  it { should validate_presence_of :score }

  it { should belong_to :user }
  it { should validate_presence_of :user }
end
