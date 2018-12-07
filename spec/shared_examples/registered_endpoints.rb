RSpec.shared_examples_for :registered_endpoints do
  context 'when unregistered' do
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
