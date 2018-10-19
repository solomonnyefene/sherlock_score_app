require 'rails_helper'

RSpec.describe 'GET /healthcheck' do
  it 'returns a 200 OK' do
    get '/healthcheck'

    expect(response.status).to eq 200
  end
end

