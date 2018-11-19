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
      context 'when KM fails to register the account' do
        let(:empty_response) { double(:response, payload: '') }
        let(:timezone) { 'UTC' }
        let(:params) { { timezone: timezone } }

        before do
          allow(Kissmetrics::CAR::Registration).to receive(:create!)
            .with(params)
            .and_return(empty_response)
        end

        it 'redirects to the new registrations page' do
          subject

          expect(response.status).to eq 302
          expect(response.location).to include '/registrations/new'
        end
      end

      context 'when KM registration succeeds' do
        let(:response_with_payload) { double(:response, payload: payload) }
        let(:timezone) { 'UTC' }
        let(:params) { { timezone: timezone } }
        let(:payload) do
          {
            account_id: 1,
            product_id: 2,
            token: '123abc',
            km_key: 'schema_loading_test'
          }
        end

        before do
          allow(Kissmetrics::CAR::Registration).to receive(:create!)
            .with(params)
            .and_return(response_with_payload)
        end

        context 'when schema creation fails' do
          before do
            allow(ReportingDB).to receive(:load_schema_for)
              .with(payload[:km_key])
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
            ActiveRecord::Tasks::DatabaseTasks.drop(
              $reporting_db_config.merge(
                'database' => 'sherlock_data_schema_loading_test'
              )
            )
          end

          it 'redirects to the segment.io setup page', drop: :reporting_db do
            subject

            expect(response.status).to eq 302
            expect(response.location).to include '/connect-segment'
          end

          it 'creates an account in the app db', drop: :reporting_db do
            subject

            account = Account.find_by(km_account_id: payload[:account_id])

            expect(account).to be
          end

          it 'creates a product in the app db', drop: :reporting_db do
            subject

            product = Product.find_by(km_product_id: payload[:product_id])

            expect(product).to be
            expect(product.km_auth_token).to eq payload[:token]
            expect(product.reporting_database).to eq "sherlock_data_#{payload[:km_key]}"
            expect(product.km_key).to eq payload[:km_key]
            expect(product.timezone).to eq timezone
            expect(product.account_id_mapping).to eq 'group id'
            expect(product.account_display_name_mapping).to eq 'name'
          end

          it 'creates a subscription in the app db', drop: :reporting_db do
            subject

            account = Account.find_by(km_account_id: payload[:account_id])

            expect(account.subscription.status).to eq 'trialing'
            expect(account.subscription.trial_end.to_date).to eq 17.days.from_now.to_date
          end
        end
      end
    end
  end
end
