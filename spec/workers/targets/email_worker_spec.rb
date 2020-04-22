require 'rails_helper'

RSpec.describe Targets::EmailWorker, type: :integration do
  let(:alert) do
    create :alert,
           custom_filter: custom_filter,
           filter_type: 'custom',
           product: score.product,
           scope: 'user',
           score_id: score.id
  end
  let(:custom_filter) do
    {
      operands: [{ event: 'event name', frequency_value: 1, type: 'event' }],
      type: 'and'
    }
  end
  let(:gmail) { double :gmail, new: gmail_instance }
  let(:gmail_instance) { double :gmail_instance, send_email: true }
  let(:message) do
    {
      body: 'This is the body',
      from: 'sender@example.com',
      subject: 'Subject',
      to: 'recipient@example.com',
      tracking_id: '123'
    }
  end
  let(:score) { create(:score, product: user.products.first) }
  let(:sherlock) { double :sherlock, new: sherlock_instance }
  let(:sherlock_instance) { double :sherlock, send_event: true }
  let!(:target) do
    create :target,
           alert: alert,
           detail: { action: :send },
           name: :email
  end
  let(:user) { create :user, :registered, email: message[:from] }
  let(:worker) { described_class.new }

  before do
    Timecop.freeze
    stub_const('Providers::Gmail', gmail)
    stub_const('Providers::Sherlock', sherlock)
  end

  after { Timecop.return }

  describe '#perform' do
    before do
      allow(worker).to receive(:tokens).and_return(
        { access_token: 'google_access_token', refresh_token: 'refresh' }
      )
      worker.perform(alert.id, message)
    end

    it 'fetches the token from the Auth0 user ' do
      expect(gmail).to have_received(:new).with(
        access_token: 'google_access_token', refresh_token: 'refresh'
      )
    end

    it 'sends the email via Gmail' do
      expect(gmail_instance).to have_received(:send_email).with(message)
    end

    it 'updates Alert#delivered_at' do
      expect(alert.reload.delivered_at.to_s).to eq(Time.zone.now.to_s)
    end

    it 'tracks the email sent event' do
      expect(sherlock_instance).to have_received(:send_event).twice
    end
  end
end
