RSpec.shared_examples_for :registered_endpoints do
  context 'when unregistered' do
    let(:car_response) { double(:car_response, payload: nil) }

    before do
      allow(Kissmetrics::CAR::Registration).to receive(:create!).and_return(car_response)
    end

    it 'renders an error' do
      subject

      expect(response.status).to eq 403
      expect(Oj.load(response.body, symbol_keys: true)).to eq(
        status: 403,
        messages: ['Forbidden. Before proceeding, register at "/registrations"']
      )
    end
  end
end
