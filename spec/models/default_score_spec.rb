# == Schema Information
#
# Table name: default_scores
#
#  id         :bigint           not null, primary key
#  score_id   :bigint
#  user_id    :bigint
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
require 'rails_helper'

RSpec.describe DefaultScore, type: :model do
  it { should belong_to :score }
  it { should validate_presence_of :score }

  it { should belong_to :user }
  it { should validate_presence_of :user }
end
