require 'rails_helper'

RSpec.describe '/app/scores/' do
  let!(:score) do
    fixtures.event('visited site')
    create(:score, product: product)
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:user) { create(:user, :registered) }

  context 'when signed in' do
    before { sign_in(user) }

    describe 'index' do
      let(:default_url) { "/app/products/#{product.id}/scores" }
      let(:url) { default_url }

      before { get url }

      it 'renders correctly' do
        expect(response.status).to eq(200)
      end

      describe 'the keys' do
        subject { json[0].keys }

        it { should include :id }
        it { should include :actives }
        it { should include :average_activation_rate }
        it { should include :average_adoption_rate }
        it { should include :average_score }
        it { should include :config }
        it { should include :lookback }
        it { should include :name }
        it { should include :product_id }
        it { should include :status }
        it { should include :updated_at }
      end

      describe 'with group score calculations' do
        let!(:activation) { create :activation, scope: :account, score: score }
        let!(:group) do
          fixtures
            .group('test')
            .calculations(
              profile.id,
              { score: 0.5 }
            )
        end
        let!(:tracked_user) do
          fixtures
            .user('1')
            .calculations(profile, score: 1.0)
            .events_all_time('visited site' => 1)
            .events_by_day('visited site' => -1)
            .group(group)
            .profiles(profile)
        end

        let(:profile) do
          fixtures
            .profile(score.id)
            .weights('visited site' => 1)
        end

        before { get url }

        describe '->average_activation_rate' do
          subject { json[0][:average_activation_rate] }

          it { should eq 1.0 }
        end

        describe '->average_adoption_rate' do
          subject { json[0][:average_adoption_rate] }

          it { should eq 1.0 }
        end

        describe '->average_score' do
          subject { json[0][:average_score] }

          it { should eq 0.5 }
        end

        describe '->actives' do
          subject { json[0][:actives] }

          it { should eq 1 }
        end
      end

      describe 'when passing the `users` scope' do
        let!(:activation) { create :activation, score: score }
        let(:url) { "#{default_url}?scope=users" }

        it 'renders correctly' do
          expect(response.status).to eq(200)
        end

        describe 'with user score calculations' do
          let!(:another_tracked_user) do
            fixtures
              .user('2')
              .calculations(profile, score: 0.2)
              .profiles(profile)
          end
          let!(:tracked_user) do
            fixtures
              .user('1')
              .calculations(profile, score: 0.8)
              .events_all_time('visited site' => 1)
              .events_by_day('visited site' => -1)
              .profiles(profile)
          end
          let(:profile) do
            fixtures
              .profile(score.id)
              .weights('visited site' => 1)
          end

          before { get url }

          describe '->average_activation_rate' do
            subject { json[0][:average_activation_rate] }

            it { should eq 0.5 }
          end

          describe '->average_adoption_rate' do
            subject { json[0][:average_adoption_rate] }

            it { should eq 0.5 }
          end

          describe '->average_score' do
            subject { json[0][:average_score] }

            it { should eq 0.5 }
          end

          describe '->actives' do
            subject { json[0][:actives] }

            it { should eq 2 }
          end
        end
      end
    end

    context 'show' do
      before { get "/app/scores/#{score.id}" }

      it 'renders the score' do
        expect(response.status).to eq(200)
      end

      describe 'keys' do
        subject { json.keys }

        it { should include :id }
        it { should include :config }
        it { should include :default }
        it { should include :lookback }
        it { should include :name }
        it { should include :product_id }
        it { should include :status }
        it { should include :updated_at }
      end
    end

    context 'update' do
      let(:params) do
        {
          params: {
            config: score.config,
            name: 'updated'
          }
        }
      end

      before { put "/app/scores/#{score.id}", params }

      it 'renders the score' do
        expect(response.status).to eq(200)
      end

      it 'updates the name' do
        expect(score.reload.name).to eq('updated')
      end

      describe 'keys' do
        subject { json.keys }

        it { should include :id }
        it { should include :config }
        it { should include :lookback }
        it { should include :name }
        it { should include :product_id }
        it { should include :status }
        it { should include :updated_at }
      end

      describe 'with a default score' do
        let(:params) do
          {
            params: {
              config: score.config,
              default: true,
              name: 'updated'
            }
          }
        end

        it 'sets the `default` attribute to true' do
          expect(json[:default]).to eq true
        end

        it 'sets the default score' do
          expect(user.default_score.score).to eq score
        end
      end

      describe 'when passing a lookback' do
        let(:params) { { params: { lookback: 1 } } }

        it 'sets the lookback' do
          expect(score.reload.lookback).to eq 1
        end
      end
    end

    context 'create' do
      let(:params) do
        {
          params: {
            config: score.config,
            lookback: 30,
            name: 'created',
            product_id: product.id
          }
        }
      end

      before { post "/app/scores", params }

      it 'renders the score' do
        expect(response.status).to eq(200)
      end

      it 'creates a new Score' do
        expect(json[:id]).to eq(score.id + 1)
      end

      describe 'keys' do
        subject { json.keys }

        it { should include :id }
        it { should include :product_id }
        it { should include :name }
        it { should include :config }
        it { should include :lookback }
        it { should include :status }
        it { should include :updated_at }
      end
    end

    context 'delete' do
      before { delete "/app/scores/#{score.id}" }

      context 'when the user has a single score' do
        it 'returns a 400 status code' do
          expect(response.status).to eq(400)
        end

        it 'returns a helpful error message' do
          expect(json[:messages]).to include(
            'You cannot destroy your only scoring profile'
          )
        end
      end

      context 'when the user has another score' do
        let!(:another_score) { create(:score, product_id: score.product_id) }

        before { delete "/app/scores/#{score.id}" }

        it 'returns a 200 status code' do
          expect(response.status).to eq(200)
        end

        it 'deletes the score' do
          expect { score.reload }.to raise_error ActiveRecord::RecordNotFound
        end

        describe 'keys' do
          subject { json.keys }

          it { should include :id }
          it { should include :product_id }
          it { should include :name }
          it { should include :config }
          it { should include :lookback }
          it { should include :status }
          it { should include :updated_at }
        end
      end
    end
  end

  context 'when not signed in' do
    context ':id' do
      before { get "/app/scores/#{score.id}" }

      it 'renders an error' do
        expect(response.status).to eq(401)
      end
    end
  end
end
