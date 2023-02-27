# == Schema Information
#
# Table name: targets
#
#  id                          :bigint           not null, primary key
#  name                        :string(255)      not null
#  detail                      :json
#  alert_id                    :bigint           not null
#  connection_authorization_id :bigint
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#
require 'rails_helper'

RSpec.describe Target, type: :model do
  it { should belong_to :alert }
  it { should belong_to(:connection_authorization).optional(true) }

  it { should validate_presence_of :alert }
  it { should validate_presence_of :name }
  it { should validate_inclusion_of(:name).in?(%w[hubspot slack]) }

  describe 'when the connection authorization has incorrect type' do
    let(:alert) { build_stubbed(:alert) }
    let(:unsupported) do
      build_stubbed(:connection_authorization, integration: 'unsupported')
    end

    subject do
      build(:target,
            alert: alert,
            connection_authorization: unsupported).tap(&:valid?)
    end

    it { should be_invalid }

    it 'adds an error' do
      expect(subject.errors.full_messages)
        .to include('Connection authorization is not a valid Slack authorization')
    end
  end
end
