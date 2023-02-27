# == Schema Information
#
# Table name: refreshes
#
#  id         :bigint           not null, primary key
#  score_id   :integer
#  duration   :integer
#  status     :string(255)      default("enqueued")
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
require 'rails_helper'

RSpec.describe Refresh, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
