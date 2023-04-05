# == Schema Information
#
# Table name: connection_histories
#
#  id                  :bigint           not null, primary key
#  connection_id       :integer
#  successful_account  :integer
#  successful_accounts :integer
#  failed_contacts     :integer
#  failed_accounts     :integer
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#
class ConnectionHistory < ApplicationRecord
  belongs_to :connection


  def upsert_successful_contacts(count = 1)
    self.update(successful_contacts: salesforce.successful_contacts.to_i + count)
  end

  def upsert_failed_contacts(count = 1)
    self.update(failed_contacts: ScoreFilter.failed_contacts.to_i + count )
  end

  def upsert_successful_accounts(count = 1)
    self.update(successful_accounts: ScoreFilter.successful_accounts.to_i + count )
  end

  def upsert_failed_accounts(count = 1)
    self.update(failed_accounts: ScoreFilter.failed_accounts.to_i + count )
  end 
end
