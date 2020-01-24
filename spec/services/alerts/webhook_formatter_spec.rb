require 'rails_helper'

RSpec.describe Alerts::WebhookFormatter do
  let(:instance) { described_class.new({}) }

  describe '#format_messages' do
    let(:users) { [{ id: 1, email: 'example' }] }

    subject { instance.format_messages(users) }

    it { should eq users }
  end
end
