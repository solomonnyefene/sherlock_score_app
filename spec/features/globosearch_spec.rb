require 'rails_helper'

RSpec.describe 'Globosearch', type: :feature, js: true do
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let(:score) { create(:score, product: product) }
  let(:qapi_score_endpoint) { "#{ENV['QUERY_API_V3_ROOT']}queries/validate" }
  let(:qapi_score_response) { { status: 200 } }
  let(:qapi_events_endpoint) do
    "#{ENV['QUERY_API_V3_ROOT']}products/#{product.km_product_id}/events"
  end
  let(:qapi_events_response) do
    {
      data: [
        {
          id: 1,
          index: 1,
          product_id: 9814,
          name: 'visited site',
          visible: true,
          total: 1,
          property_indices: [],
          first_used_at: '2011-08-18T14:50:00-07:00',
          last_used_at: '2018-02-14T09:01:58-08:00',
          first_sent_at: '2012-04-20T14:05:38-07:00',
          last_sent_at: '2018-02-14T09:01:58-08:00'
        }
      ]
    }
  end

  let(:summary_endpoint) { "#{ENV['LOCALHOST']}/scores/#{score.id}/dashboard/summary" }
  let(:summary_response) do
    { average_score: 0.24443992200979672, active_user_count: 775 }
  end

  let(:charts_endpoint) { "#{ENV['LOCALHOST']}/scores/#{score.id}/dashboard/charts" }
  let(:charts_response) do
    {
      active_users_count: 775,
      last_export: '2018-02-07T09:32:36-05:00',
      score_quantiles: [
        { score_range: 4.0, count: 57 },
        { score_range: 3.0, count: 69 },
        { score_range: 2.0, count: 140 },
        { score_range: 1.0, count: 509 }
      ],
      score_over_time: [
        { days_ago: 0, avg_score: 0.24443992200979672 },
        { days_ago: 1, avg_score: 0.23147196851141905 },
        { days_ago: 2, avg_score: 0.22980253140719809 }
      ]
    }
  end

  let(:active_users_endpoint) { "#{ENV['LOCALHOST']}/scores/#{score.id}/dashboard/active_users" }
  let(:active_users_response) do
    {
      active_user_count: 775,
      top_users: [
        { id: 1, email: 'dlyons@kissmetrics.com', score: 0.9996973552724336 }
      ]
    }
  end

  let(:event_breakdown_endpoint) { "#{ENV['LOCALHOST']}/scores/#{score.id}/dashboard/event_breakdown" }
  let(:event_breakdown_response) do
    {
      breakdown: [
        {
          name: 'visited site',
          counts: 1,
          weight: 1.0,
          event_score: 1.0
        }
      ]
    }
  end

  let(:dashboard_queries) do
    [
      { endpoint: qapi_events_endpoint, response: qapi_events_response },
      { endpoint: summary_endpoint, response: summary_response },
      { endpoint: active_users_endpoint, response: active_users_response },
      { endpoint: charts_endpoint, response: charts_response },
      { endpoint: event_breakdown_endpoint, response: event_breakdown_response }
    ]
  end

  before(:each) do
    seed_user(email: 'dylons@kissmetrics.com')

    # create score
    seed_score
    stub_request(:post, qapi_score_endpoint).and_return(
      status: 200,
      body: qapi_score_response.to_json
    )

    dashboard_queries.each do |query|
      stub_request(:get, query[:endpoint]).and_return(
        status: 200,
        body: query[:response].to_json
      )
    end

    sign_in(user)
  end

  context 'when on the dashboard' do
    before(:each) do
      visit '/dashboard'
    end

    xit 'can search for a user and visit their profile' do
      fill_in 'Search email or name', with: "dylons\n"

      within '.popup--children' do
        click_link
      end

      expect(page).to have_content 'Engagement score breakdown'
      expect(page).to have_content 'Traits'
      expect(page).to have_current_path '/user/1', only_path: true
    end
  end
end
