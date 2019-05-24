require 'rails_helper'

RSpec.describe 'scores/events' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let!(:profile) do
    fixtures.profile(score.id).weights(visited_site: 1)
  end
  let!(:score) do
    create(:score, product: product)
  end
  let(:user) { create(:user, :registered) }

  describe '/app/scores/{id}/events' do
    before do
      tracked_user = fixtures.user('1')
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
      tracked_user.events_by_day(signed_up: [-8])

      tracked_user = fixtures.user('2')
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
      tracked_user.events_by_day(visited_site: [0, -4, -8])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get "/app/scores/#{score.id}/events"
      end

      describe 'the returned JSON' do
        subject { json.keys }

        it { should include(:by) }
        it { should include(:limit) }
        it { should include(:offset) }
        it { should include(:order) }
        it { should include(:results) }
      end

      describe 'the results' do
        subject { json[:results].first.keys }

        it { should include :adoption_rate }
        it { should include :adoption_rate_growth }
      end

      describe 'results[:adoption_rate]' do
        subject { json[:results].find { |result| result[:name] == 'visited_site' }[:adoption_rate] }

        it { should eq 100 }

        describe 'with no events in the period' do
          subject { json[:results].find { |result| result[:name] == 'signed_up' }[:adoption_rate] }

          it { should eq 0 }
        end
      end

      describe 'results[:adoption_rate_growth]' do
        subject { json[:results].find { |result| result[:name] == 'visited_site' }[:adoption_rate_growth] }

        it { should eq 100 }

        describe 'with a negative growth rate' do
          subject { json[:results].find { |result| result[:name] == 'signed_up' }[:adoption_rate_growth] }

          it { should eq -100 }
        end
      end

      describe 'results[:average_adoption_rate]' do
        subject { json[:average_adoption_rate] }

        it 'returns the mean of all adoption rates' do
          should eq 50
        end
      end

      describe 'results[:average_adoption_rate_growth]' do
        subject { json[:average_adoption_rate_growth] }

        it 'returns the mean of the adoption rate growth' do
          should eq 0
        end
      end

      describe 'results[:average_group_score]' do
        before do
          fixtures
            .user('abc')
            .events_by_day(visited_site: [-1])
            .calculations(profile, score: 1.0)
            .profiles(profile)
          get "/app/scores/#{score.id}/events"
        end

        subject { json[:average_group_score] }

        it 'returns the mean of the average score' do
          should eq 0.0
        end
      end

      describe 'results[:average_user_score]' do
        before do
          fixtures
            .user('abc')
            .events_by_day(visited_site: [-1])
            .calculations(profile, score: 1.0)
            .profiles(profile)
          get "/app/scores/#{score.id}/events"
          puts json
        end

        subject { json[:average_user_score] }

        it 'returns the mean of the average score' do
          should eq 0.5
        end
      end
    end

    describe 'when not signed in' do
      before { get "/app/scores/#{score.id}/events" }

      it 'returns a 401 error' do
        expect(response.status).to eq 401
      end
    end
  end
end
