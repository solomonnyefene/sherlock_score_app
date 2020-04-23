require 'rails_helper'

RSpec.describe '/app/scores/:score_id/activations' do
  let!(:activation) do
    create(:activation, score: score, scope: 'user', steps: [step1, step2])
  end
  let!(:ran_report) { fixtures.event('ran report', 2) }
  let!(:score) { create(:score, product: user.products.first) }
  let!(:user) { create(:user, :registered) }
  let!(:visited_site) { fixtures.event('visited site', 1) }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:step1) { { type: 'event', event: visited_site.name } }
  let(:step2) { { type: 'event', event: ran_report.name } }
  let(:url) { "/app/scores/#{score.id}/activations" }

  describe 'when signed in' do
    before { sign_in(user) }

    describe 'GET index' do
      before { get url }

      it 'renders successfully' do
        expect(response.status).to eq 200
      end

      describe 'the response body' do
        subject { json }

        it { should_not be_empty }

        describe 'keys' do
          subject { json[0].keys }

          it { should include :id }
          it { should include :intro }
          it { should include :intro_html }
          it { should include :scope }
          it { should include :score_id }
          it { should include :steps }
        end

        describe '-> steps' do
          subject { json[0][:steps][0] }

          it { should include({ id: activation.activation_steps.first.id }) }
        end
      end
    end

    describe 'GET show' do
      before { get "#{url}/user" }

      it 'renders successfully' do
        expect(response.status).to eq 200
      end

      describe 'the response body' do
        subject { json }

        it { should_not be_empty }

        describe 'keys' do
          subject { json.keys }

          it { should include :id }
          it { should include :intro }
          it { should include :intro_html }
          it { should include :scope }
          it { should include :score_id }
          it { should include :steps }
        end
      end

      describe 'when the activation has intro text' do
        let!(:activation) do
          create(
            :activation,
            intro: intro, score: score, scope: 'user', steps: [step1, step2]
          )
        end
        let(:intro) do
          {
            'blocks' => [
              {
                'key' => 'bok04',
                'text' => 'Intro Text',
                'type' => 'unstyled',
                'depth' => 0,
                'inlineStyleRanges' => [],
                'entityRanges' => [],
                'data' => {}
              }
            ],
            'entityMap' => {}
          }
        end

        it 'returns the rendered HTML' do
          expect(json[:intro_html]).to eq '<div>Intro Text</div>'
        end
      end
    end

    describe 'POST' do
      let(:params) { { scope: 'account', steps: [step1] } }

      before { post url, params: params }

      it 'renders successfully' do
        expect(response.status).to eq 200
      end

      describe 'the response keys' do
        subject { json.keys }

        it { should include :id }
        it { should include :scope }
        it { should include :score_id }
        it { should include :steps }
      end

      describe 'when steps are empty' do
        let(:params) { { scope: 'account', steps: [] } }

        it 'renders an error' do
          expect(response.status).to eq 400
        end

        it 'returns an error message' do
          expect(json[:messages]).to eq(
            ['Activation steps must have at least 1 filter']
          )
        end
      end

      describe 'when an activation already exists with the (score_id, scope)' do
        let(:params) { { scope: 'user', steps: [step1] } }

        it 'renders an error' do
          expect(response.status).to eq 400
        end

        it 'returns an error message' do
          expect(json[:messages]).to eq(['The record is not unique'])
        end
      end

      describe 'with a Users filter' do
        let(:params) do
          {
            scope: 'account',
            steps: [
              {
                ambit: 'total',
                comparison_mode: 'equals',
                comparison_string: '10',
                score_id: score.id,
                type: 'count'
              }
            ]
          }
        end

        it 'renders successfully' do
          expect(response.status).to eq 200
        end

        it 'saves the filter' do
          expect(json[:steps]).to include(
            a_hash_including(
              ambit: 'total',
              comparison_mode: 'equals',
              comparison_string: '10',
              description: nil,
              type: 'count'
            )
          )
        end
      end
    end

    describe 'PUT' do
      before { put "#{url}/#{activation.id}", params: params }

      describe 'replacing existing steps' do
        let(:params) { { steps: [step2] } }

        it 'renders successfully' do
          expect(response.status).to eq 200
        end

        it 'returns the steps' do
          expect(json[:steps]).to eq(
            [
              step2.merge(
                active: false,
                description: nil,
                description_html: '',
                id: activation.activation_steps.last.id + 1
              )
            ]
          )
        end
      end

      describe 'updating existing steps' do
        let(:params) do
          {
            activation_steps_attributes: [
              { id: activation.activation_steps.first.id, _destroy: '1' },
              { id: activation.activation_steps.last.id, active: true, filter: step2 }
            ]
          }
        end

        it 'renders successfully' do
          expect(response.status).to eq 200
        end

        it 'returns the steps' do
          expect(json[:steps]).to eq(
            [
              step2.merge(
                active: true,
                description: nil,
                description_html: '',
                id: activation.activation_steps.last.id
              )
            ]
          )
        end
      end

      describe 'updating the intro' do
        let(:intro) do
          {
            'blocks' => [
              {
                'key' => 'bok04',
                'text' => 'Updated',
                'type' => 'unstyled',
                'depth' => 0,
                'inlineStyleRanges' => [],
                'entityRanges' => [],
                'data' => {}
              }
            ],
            'entityMap' => {}
          }
        end
        let(:params) { { intro: intro } }

        it 'renders successfully' do
          expect(response.status).to eq 200
        end

        it 'sets the intro attribute' do
          expect(json[:intro_html]).to eq '<div>Updated</div>'
        end
      end
    end

    describe 'DELETE' do
      before { delete "#{url}/#{activation.id}" }

      it 'renders successfully' do
        expect(response.status).to eq 200
      end

      it 'deletes the activation' do
        expect { activation.reload }.to raise_error ActiveRecord::RecordNotFound
      end
    end
  end

  describe 'when not signed in' do
    describe 'GET index' do
      it 'renders an error' do
        get url

        expect(response.status).to eq 401
      end
    end
  end
end
