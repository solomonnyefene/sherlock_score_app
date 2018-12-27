require 'rails_helper'

RSpec.describe 'POST /registrations' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user) }
  let(:params) { {} }

  subject { post '/registrations', params: params, as: :json }

  it_behaves_like :authenticated_endpoints

  context 'when authorized' do
    before(:each) { sign_in(user) }

    context 'when a timezone is omitted from the request' do
      it 'returns a 400 Bad Request' do
        subject

        expect(response.status).to eq 400
        expect(json).to eq(
          status: 400,
          messages: ['param is missing or the value is empty: timezone']
        )
      end
    end

    context 'when an invalid timezone is provided' do
      xit 'returns a 400 Bad Request' do
        subject

        expect(response.status).to eq 400
        expect(json).to eq(
          status: 400,
          messages: ['Timezone must be one of...']
        )
      end
    end

    context 'when a valid timezone is provided' do
      let(:timezone) { 'UTC' }
      let(:params) { { timezone: timezone } }

      let(:key) { 'schema_loading_test' }

      before do
        allow_any_instance_of(KmRegistrationsController).to receive(:key)
          .and_return(key)
      end

      context 'when schema creation fails' do
        before do
          allow(ReportingDB).to receive(:create)
            .with("sherlock_data_#{key}", timezone)
            .and_return(false)
        end

        it 'redirects to the new registrations page' do
          subject

          expect(response.status).to eq 302
          expect(response.location).to include '/registrations/new'
        end
      end

      context 'when schema creation succeeds' do
        before(:each) { Timecop.freeze }

        after(:each) do
          Timecop.return
          db.query('DROP DATABASE sherlock_data_schema_loading_test')
        end

        it 'redirects to the segment.io setup page', drop: :reporting_db do
          subject

          expect(response.status).to eq 302
          expect(response.location).to include '/connect-segment'
        end

        it 'creates an account in the app db', drop: :reporting_db do
          subject

          account = Account.last

          expect(account).to be
        end

        it 'creates a product in the app db', drop: :reporting_db do
          subject

          account = Account.last
          product = account.products.last

          expect(product).to be
          expect(product.reporting_database).to eq "sherlock_data_#{key}"
          expect(product.km_key).to eq key
          expect(product.timezone).to eq timezone
          expect(product.account_id_mapping).to eq 'group id'
          expect(product.account_display_name_mapping).to eq 'name'
        end

        it 'creates a subscription in the app db', drop: :reporting_db do
          subject

          account = Account.last

          expect(account.subscription.status).to eq 'trialing'
          expect(account.subscription.trial_end.to_date).to eq 17.days.from_now.to_date
        end
      end
    end
  end
end
