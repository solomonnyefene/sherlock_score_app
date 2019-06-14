require 'rails_helper'

RSpec.describe 'scores/adoptions' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let!(:profile) do
    fixtures.profile(score.id).weights(visited_site: 1)
  end
  let!(:score) do
    create(:score, product: product)
  end
  let(:user) { create(:user, :registered) }

  describe '/app/scores/:score_id/adoptions' do
    let(:tracked_user) { fixtures.user('1') }
    let(:url) { "/app/scores/#{score.id}/adoptions" }

    before do
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
      tracked_user.events_by_day("visited site" => [0])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get url
      end

      describe '->over_time' do
        subject { json[:over_time] }

        it 'is an Array of adoption rates per day' do
          is_expected.to eq [
            { days_ago: 0, adoption_rate: 100 },
            { days_ago: 1, adoption_rate: 0 },
            { days_ago: 2, adoption_rate: 0 },
            { days_ago: 3, adoption_rate: 0 },
            { days_ago: 4, adoption_rate: 0 },
            { days_ago: 5, adoption_rate: 0 },
            { days_ago: 6, adoption_rate: 0 }
          ]
        end
      end

      describe '->lookback' do
        subject { json[:lookback] }

        it 'is the time period we are displaying results for' do
          is_expected.to eq 6
        end
      end

      describe '->changed' do
        subject { json[:changed] }

        it 'is the difference between the first and last results' do
          is_expected.to eq 100
        end
      end
    end
  end

  describe '/app/scores/:score_id/accounts/:account_id/adoptions' do
    let(:another_tracked_user) { fixtures.user('2').group('another') }
    let(:group) { fixtures.group('acme') }
    let(:tracked_user) { fixtures.user('1').group(group) }
    let(:url) { "/app/scores/#{score.id}/accounts/#{group.id}/adoptions" }

    before do
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
      tracked_user.events_by_day("visited site" => [0])
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: another_tracked_user.id })
      another_tracked_user.events_by_day("visited site" => [-1])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get url
      end

      describe '->over_time' do
        subject { json[:over_time] }

        it 'is an Array of adoption rates per day' do
          is_expected.to eq [
            { days_ago: 0, adoption_rate: 100 },
            { days_ago: 1, adoption_rate: 0 },
            { days_ago: 2, adoption_rate: 0 },
            { days_ago: 3, adoption_rate: 0 },
            { days_ago: 4, adoption_rate: 0 },
            { days_ago: 5, adoption_rate: 0 },
            { days_ago: 6, adoption_rate: 0 }
          ]
        end
      end
    end
  end

  describe '/app/scores/:score_id/users/:user_id/adoptions' do
    let(:another_tracked_user) { fixtures.user('2') }
    let(:tracked_user) { fixtures.user('1') }
    let(:url) { "/app/scores/#{score.id}/users/#{tracked_user.id}/adoptions" }

    before do
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
      tracked_user.events_by_day("visited site" => [0])
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: another_tracked_user.id })
      another_tracked_user.events_by_day("visited site" => [-1])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get url
      end

      describe '->over_time' do
        subject { json[:over_time] }

        it 'is an Array of adoption rates per day' do
          is_expected.to eq [
            { days_ago: 0, adoption_rate: 100 },
            { days_ago: 1, adoption_rate: 0 },
            { days_ago: 2, adoption_rate: 0 },
            { days_ago: 3, adoption_rate: 0 },
            { days_ago: 4, adoption_rate: 0 },
            { days_ago: 5, adoption_rate: 0 },
            { days_ago: 6, adoption_rate: 0 }
          ]
        end
      end
    end
  end
end
