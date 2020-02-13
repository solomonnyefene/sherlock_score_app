require 'rails_helper'

RSpec.describe SubscriptionItem, type: :model do
  it { should belong_to :subscription }
end
