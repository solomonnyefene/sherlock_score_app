require 'rails_helper'

RSpec.describe 'Users endpoint' do
  let!(:event) { fixtures.event('visited site') }
  let!(:profile) { fixtures.profile(score.id).weights({ event => 1 }) }
  let!(:score) { create(:score, product: product, lookback: 1) }
  let!(:user) do
    fixtures
      .user('foo@bar.com', id = 1)
      .calculations(profile, score: 1.0, score_change: 0.5)
      .profiles(score.id)
      .events_by_day({ event => 0 })
      .traits(
        email: 'foo@bar.com',
        hubspot_profile_url: 'https://hubspot.com',
        intercom_app_id: '123',
        intercom_id: '456',
        name: 'Foo',
        user_owner_name: 'Owner'
      )
  end
  let(:app_user) { create(:user, :registered) }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { app_user.products.first }

  describe 'GET /app/scores/:score_id/users/:id' do
    let(:url) { "/app/scores/#{score.id}/users/#{user.id}" }

    context 'when not authenticated' do
      before { get url }

      it 'returns a 401 Unauthenticated' do
        expect(response.status).to eq(401)
      end

      it 'returns a friendly error message' do
        expect(json).to eq(error: 'You need to sign in or sign up before continuing.')
      end
    end

    context 'when authenticated' do
      before { sign_in(app_user) }

      context 'but unauthorized' do
        before do
          app_user.accounts.first.subscription.update(status: :canceled)
          get url
        end

        it 'returns a 403 Forbidden' do
          expect(response.status).to eq(403)
        end

        it 'returns a friendly error message' do
          expect(json).to eq(
            status: 403,
            messages: ['You are not authorized to access this page.']
          )
        end
      end

      context 'when authorized' do
        context 'but the user does not exist in the reporting DB' do
          let(:user) { double id: 20000000 }

          before { get url }

          it 'returns a 404 Not Found' do
            expect(response.status).to eq 404
          end

          it 'returns a friendly error message' do
            expect(json).to eq(status: 404, messages: ['User not found.'])
          end
        end

        context 'and the user exists in the reporting DB' do
          before { get url }

          it 'returns a 200 OK' do
            expect(response.status).to eq 200
          end

          describe 'the keys' do
            subject { json.keys }

            it { should include :account }
            it { should include :adoption }
            it { should include :email }
            it { should include :excluded }
            it { should include :first_seen }
            it { should include :frequency }
            it { should include :id }
            it { should include :last_seen }
            it { should include :owner_name }
            it { should include :owner_name_trait }
            it { should include :score }
            it { should include :score_change }
            it { should include :score_over_time }
            it { should include :segments }
            it { should include :traits }
          end

          describe '->frequency' do
            subject { json[:frequency] }

            it 'returns the change percentage' do
              expect(subject[:changed]).to eq 0
            end

            it 'returns the correct count' do
              expect(subject[:count]).to eq 1
            end

            it 'returns the lookback that was used' do
              expect(subject[:lookback]).to eq 30
            end

            it 'returns the previous count' do
              expect(subject[:previous]).to eq 0
            end
          end

          describe '->adoption' do
            subject { json[:adoption] }

            it 'returns the change percentage' do
              expect(subject[:changed]).to eq 100
            end

            it 'returns the previous rate' do
              expect(subject[:previous]).to eq 0
            end

            it 'returns the adoption rate' do
              expect(subject[:rate]).to eq 100
            end

            it 'returns the lookback that was used' do
              expect(subject[:lookback]).to eq 30
            end
          end

          describe '->traits' do
            subject { json[:traits] }

            it 'includes email' do
              expect(subject)
                .to include(a_hash_including(name: 'email', value: 'foo@bar.com'))
            end

            it 'includes frequency' do
              expect(subject)
                .to include(a_hash_including(name: 'frequency', value: 1))
            end
          end

          describe '->connected_urls' do
            subject { json[:connected_urls] }

            it { should match(a_hash_including(hubspot: 'https://hubspot.com')) }
            it { should match(a_hash_including(intercom: 'https://app.intercom.io/a/apps/123/users/456')) }

            describe 'without a profile URL trait' do
              let!(:user) do
                fixtures
                  .user('foo@bar.com', id = 1)
                  .profiles(score.id)
              end

              it { should eq({}) }
            end
          end

          describe '->owner_name' do
            subject { json[:owner_name] }

            it { should eq 'Owner' }
          end

          describe '->owner_name_trait' do
            subject { json[:owner_name_trait] }

            it { should eq 'user_owner_name' }
          end
        end
      end
    end
  end

  describe 'GET /app/scores/:score_id/users' do
    let(:url) { "/app/scores/#{score.id}/users" }

    before do
      sign_in app_user
      get url
    end

    it 'returns a 200 status code' do
      expect(response.status).to eq 200
    end

    describe 'the body keys' do
      subject { json.keys }

      it { should include :by }
      it { should include :limit }
      it { should include :offset }
      it { should include :order }
      it { should include :results }
      it { should include :total }
    end

    describe 'the results attribute' do
      subject { json[:results] }

      it { should include a_hash_including(display_name: 'Foo') }
      it { should include a_hash_including(email: 'foo@bar.com') }
      it { should include a_hash_including(name: 'Foo') }
      it { should include a_hash_including(score: 1.0) }
      it { should include a_hash_including(score_change: 0.5) }
      it { should include a_hash_including(tracking_id: 'foo@bar.com') }

      describe 'with a request for the frequency column' do
        before { get "#{url}?column[]=frequency" }

        it { should include a_hash_including(frequency: "1/1") }
      end
    end
  end
end
