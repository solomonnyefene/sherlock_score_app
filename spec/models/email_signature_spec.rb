# == Schema Information
#
# Table name: email_signatures
#
#  id         :bigint           not null, primary key
#  user_id    :bigint           not null
#  content    :json
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
require 'rails_helper'

RSpec.describe EmailSignature, type: :model do
  it { should belong_to :user }

  it { should validate_presence_of(:user_id) }
end
