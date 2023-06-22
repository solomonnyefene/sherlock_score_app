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
FactoryBot.define do
  factory :connection_history do
    connection_id { 1 }
    successful_account { 1 }
    successful_accounts { 1 }
    failed_contacts { "MyString" }
    integer { "MyString" }
    failed_accounts { 1 }
  end
end
