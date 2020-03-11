require 'rails_helper'

RSpec.describe Alerts::EmailFormatter do
  let(:alert) { double :alert, target: target }
  let(:instance) { described_class.new(alert) }
  let(:target) { double :target, detail: { 'subject' => 'Subject' } }

  describe '#format_messages' do
    let(:users) { [{ id: 1, email: 'example' }] }

    subject { instance.format_messages(users) }

    it 'creates an email' do
      expect(subject[0][:subject]).to eq 'Subject'
    end
  end
end
