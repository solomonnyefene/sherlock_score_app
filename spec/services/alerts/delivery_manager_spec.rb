# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Alerts::DeliveryManager do
  let(:product) { create(:product) }
  let(:alert) do
    double :alert, action_histories: double(create: true), id: 1, touch: true, product: product
  end
  let(:formatter) { double(new: double(format_messages: messages)) }
  let(:manager) do
    described_class.new(
      alert: alert,
      connection: connection,
      formatter: formatter,
      ids: [1],
      worker: worker
    )
  end
  let(:messages) { [{ id: 1 }] }
  let(:query) { double :query, run: [1] }
  let(:subject_id) { 1 }
  let(:worker) { double(:worker, perform_async: true) }

  before do
    stub_const('Alerts::Query', double(new: query))
  end

  describe '#deliver' do
    subject { manager.deliver }

    it { should eq 1 }

    it 'queues a job to deliver the message' do
      subject
      expect(worker).to have_received(:perform_async)
    end
  end
end
