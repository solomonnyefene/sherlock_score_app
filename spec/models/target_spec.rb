require 'rails_helper'

RSpec.describe Target, type: :model do
  it { should belong_to :alert }
  it { should belong_to :connection_authorization }

  it { should validate_presence_of :alert }
  it { should validate_presence_of :name }
  it { should validate_inclusion_of(:name).in?(%w[slack]) }

  describe 'when the connection authorization has incorrect type' do
    let(:alert) { build_stubbed(:alert) }
    let(:intercom) do
      build_stubbed(:connection_authorization, integration: 'intercom')
    end

    subject { build(:target, alert: alert, connection_authorization: intercom).tap(&:valid?) }

    it { should be_invalid }

    it 'adds an error' do
      expect(subject.errors.full_messages)
        .to include('Connection authorization is not a valid Slack authorization')
    end
  end
end
