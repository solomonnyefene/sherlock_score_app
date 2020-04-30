require 'rails_helper'

RSpec.describe 'activation details' do
  let!(:event) { fixtures.event('visited site', 1) }
  let!(:score) do
    create(:score, product: product)
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:user) { create(:user, :registered) }

  describe 'POST /app/scores/:score_id/activation_detail' do
    let(:url) { "/app/scores/#{score.id}/activation_detail" }

    describe 'when not authenticated' do
      before { post url }

      subject { response.status }

      it { should eq(401) }
    end

    describe 'when authenticated' do
      let!(:activation) { create(:activation, score: score, scope: :account) }
      let!(:user_activation) { create(:activation, score: score, scope: :user) }
      let!(:tracked_user) do
        fixtures
          .user('1')
          .group(group)
          .profiles(profile)
          .events_all_time('visited site' => 1)
          .traits(name: 'User')
          .calculations(score.id, score: 1)
      end
      let(:group) do
        fixtures
          .group('test')
          .traits(name: 'Test')
          .calculations(score.id, score: 1)
      end
      let(:profile) { fixtures.profile(score.id).weights('visited site' => 1) }

      before { sign_in(user) }

      describe 'by default' do
        before { post url }

        it 'returns a 200' do
          expect(response.status).to eq 200
        end

        it 'returns a count of matching accounts' do
          expect(json[:total]).to eq 1
        end

        it 'returns the average activation rate' do
          expect(json[:average_activation_rate]).to eq '1.0'
        end

        it 'returns the results as an array' do
          expect(json[:results]).to match(kind_of(Array))
        end

        describe '->results' do
          subject { json[:results].first }

          it { should include(activation_rate: '1.0') }
          it { should include(display_name: 'Test') }
          it { should include(score: 1.0) }
        end
      end

      describe 'with 2 steps and 3 accounts' do
        let!(:activation) do
          create(:activation, score: score, scope: :account, steps: steps)
        end
        let!(:another_user) do
          fixtures
            .user('2')
            .group(another_group)
            .profiles(profile)
            .events_all_time('visited site' => 1, signed_up: 1)
        end
        let(:another_group) do
          fixtures
            .group('another')
            .traits(name: 'Another')
            .calculations(score.id, score: 0.5)
        end
        let!(:inactive_user) do
          fixtures
            .user('3')
            .traits(name: 'Inactive User')
            .group(inactive_group)
            .profiles(profile)
        end
        let(:inactive_group) do
          fixtures
            .group('inactive')
            .traits(name: 'Inactive')
            .calculations(score.id, score: 0)
        end
        let(:steps) do
          [
            {
              type: 'event',
              event: 'visited site'
            },
            {
              type: 'event',
              event: 'signed_up'
            }
          ]
        end

        describe 'by default' do
          before { post url }

          it 'counts all accounts' do
            expect(json[:total]).to eq 3
          end

          it 'returns the correct average activation' do
            expect(json[:average_activation_rate]).to eq '0.5'
          end

          it 'returns the distribution stats' do
            expect(json[:distribution].length).to eq 3
          end

          describe '->distribution' do
            subject { json[:distribution] }

            it { should eq({ '0.0': 1, '0.5': 1, '1.0': 1 }) }
          end
        end

        describe 'with an activation_rate facet' do
          before { post url, params: { facets: { activation_rate: [0] } } }

          it 'returns a list of matching groups' do
            expect(json[:results])
              .to eq [{
                activation_rate: "0.0",
                activation_step_0: 0,
                activation_step_1: 0,
                activation_total: 0,
                id: inactive_group.id,
                display_name: 'Inactive',
                score: 0.0
              }]
          end
        end

        describe 'with multiple activation rates' do
          before { post url, params: { facets: { activation_rate: [0, 1] } } }

          it 'returns a list of matching groups' do
            expect(json[:results])
              .to eq [
                {
                  activation_rate: "0.5",
                  activation_step_0: 1,
                  activation_step_1: 0,
                  activation_total: 1,
                  id: group.id,
                  display_name: 'Test',
                  score: 1.0
                },
                {
                  activation_rate: "0.0",
                  activation_step_0: 0,
                  activation_step_1: 0,
                  activation_total: 0,
                  id: inactive_group.id,
                  display_name: 'Inactive',
                  score: 0.0
                }
              ]
          end
        end

        describe 'with a user scope and an activation_rate facet' do
          before do
            post url, params: { facets: { activation_rate: [0] }, scope: 'user' }
          end

          it 'returns a list of matching users' do
            expect(json[:results])
              .to eq [{
                activation_rate: "0.0",
                activation_step_0: 0,
                activation_total: 0,
                display_name: 'Inactive User',
                email: nil,
                id: inactive_user.id,
                score: nil
              }]
          end
        end

        describe 'when including a step' do
          before { post url, params: { steps: { include: [0] } } }

          it 'returns a list of matching groups' do
            expect(json[:results])
              .to eq [
                {
                  activation_rate: "0.5",
                  activation_step_0: 1,
                  activation_step_1: 0,
                  display_name: 'Test',
                  id: group.id,
                  score: 1.0
                },
                {
                  activation_rate: "1.0",
                  activation_step_0: 1,
                  activation_step_1: 1,
                  display_name: 'Another',
                  id: another_group.id,
                  score: 0.5
                }
              ]
          end

          it 'returns the filtered count' do
            expect(json[:total]).to eq 2
          end

          it 'returns the filtered distribution' do
            expect(json[:distribution]).to eq({ '0.5': 1, '1.0': 1 })
          end
        end

        describe 'when excluding a step' do
          before { post url, params: { steps: { exclude: [0] } } }

          it 'returns a list of matching groups' do
            expect(json[:results])
              .to eq [
                {
                  activation_rate: "0.0",
                  activation_step_0: 0,
                  activation_step_1: 0,
                  id: inactive_group.id,
                  display_name: 'Inactive',
                  score: 0.0
                }
              ]
          end

          it 'returns the filtered count' do
            expect(json[:total]).to eq 1
          end

          it 'returns the filtered distribution' do
            expect(json[:distribution]).to eq({ '0.0': 1 })
          end
        end

        describe 'with conflicting step filters' do
          before { post url, params: { steps: { exclude: [0], include: [1] } } }

          it 'returns an empty list' do
            expect(json[:results]).to be_empty
          end

          it 'returns the filtered count' do
            expect(json[:total]).to eq 0
          end

          it 'returns the filtered distribution' do
            expect(json[:distribution]).to be_empty
          end
        end

        describe 'with a filter' do
          let(:filter) do
            {
              type: 'and',
              operands: [
                {
                  date_range: {
                    preset: 'ever',
                    type: 'preset'
                  },
                  event: 'signed_up',
                  first_event: false,
                  frequency_occurrence: 'at_least',
                  frequency_value: '1',
                  negate: false,
                  type: 'event',
                  with_property: false
                }
              ]
            }
          end

          before { post url, params: { filter: filter } }

          it 'filters the count' do
            expect(json[:total]).to eq 1
          end

          it 'filters the list' do
            expect(json[:results])
              .to eq [{
                activation_rate: '1.0',
                activation_step_0: 1,
                activation_step_1: 1,
                display_name: 'Another',
                id: another_group.id,
                score: 0.5
              }]
          end
        end
      end

      describe 'with pagination' do
        before do
          3.times do |index|
            group = fixtures.group("group-#{index}")
            fixtures.user(index).group(group).profiles(profile).events_all_time(signed_up: 1)
          end
        end

        before { post url, params: { limit: 2 } }

        it 'returns paginated results' do
          expect(json[:results].size).to eq 2
        end
      end

      describe 'with the user scope' do
        before { post url, params: { scope: 'user' } }

        it 'returns a list of users' do
          expect(json[:results])
            .to eq [{
              activation_rate: "1.0",
              activation_step_0: 1,
              display_name: 'User',
              email: nil,
              id: tracked_user.id,
              score: 1.0
            }]
        end

        it 'counts all users' do
          expect(json[:total]).to eq 1
        end

        it 'returns the correct average activation' do
          expect(json[:average_activation_rate]).to eq '1.0'
        end

        it 'returns the distribution stats' do
          expect(json[:distribution].length).to eq 1
        end
      end

      describe 'with 3 users and the user scope' do
        let!(:another_user) do
          fixtures
            .user('2')
            .profiles(profile)
            .events_all_time('visited site' => 1, signed_up: 1)
        end
        let!(:inactive_user) do
          fixtures
            .user('3')
            .profiles(profile)
        end

        before { post url, params: { scope: 'user' } }

        describe '->distribution' do
          subject { json[:distribution] }

          it { should eq({ '0.0': 1, '1.0': 2 }) }
        end
      end

      describe 'with a filter' do
        let(:another_group) do
          fixtures
            .group('another')
            .traits(name: 'Another')
            .calculations(score.id, score: 0.5)
        end
        let!(:another_user) do
          fixtures
            .user('2')
            .profiles(profile)
            .group(another_group)
            .events_all_time(signed_up: 1)
        end
        let(:filter) do
          {
            type: 'and',
            operands: [
              {
                type: 'event',
                event: 'visited site'
              }
            ]
          }
        end

        before { post url, params: { filter: filter } }

        it 'filters the count' do
          expect(json[:total]).to eq 1
        end

        it 'filters the list' do
          expect(json[:results])
            .to eq [{
              activation_rate: "1.0",
              activation_step_0: 1,
              display_name: 'Test',
              id: group.id,
              score: 1.0
            }]
        end

        it 'filters the distribution stats' do
          expect(json[:distribution].length).to eq 1
        end
      end

      describe 'scoped by user and with a filter' do
        let(:another_group) do
          fixtures
            .group('another')
            .traits(name: 'Another')
            .calculations(score.id, score: 0.5)
        end
        let!(:another_user) do
          fixtures
            .user('2')
            .profiles(profile)
            .group(another_group)
            .events_all_time(signed_up: 1)
        end
        let(:filter) do
          {
            type: 'and',
            operands: [
              {
                type: 'event',
                event: 'visited site'
              }
            ]
          }
        end

        before { post url, params: { filter: filter, scope: 'user' } }

        it 'filters the user count' do
          expect(json[:total]).to eq 1
        end

        it 'filters the list' do
          expect(json[:results])
            .to eq [{
              activation_rate: "1.0",
              activation_step_0: 1,
              display_name: 'User',
              email: nil,
              id: tracked_user.id,
              score: 1.0
            }]
        end

        it 'filters the distribution stats' do
          expect(json[:distribution].length).to eq 1
        end
      end
    end
  end
end
