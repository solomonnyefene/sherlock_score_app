# == Schema Information
#
# Table name: connection_histories
#
#  id                  :bigint           not null, primary key
#  connection_id       :integer
#  successful_contacts :integer
#  successful_accounts :integer
#  failed_contacts     :integer
#  failed_accounts     :integer
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#
require "rails_helper"

RSpec.describe ConnectionHistory, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
