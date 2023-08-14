require "rails_helper"

RSpec.describe Connections::HubspotAllTraitsWorker do
  describe "#perform" do
    let(:user_a) { create(:user, email: "abc@bar.com") }
    let(:user_b) { create(:user, email: "xyz@bar.com") }
    let(:account) { create(:account) }
    let(:product) { create(:product, account: account) }

    let(:credentials) { {
      "access_token" => "abc",
      "refresh_token" => "123"
    }}
    let(:params) do
      {
        "credentials" => credentials,
        "product_id" => "#{product.id}"
      }
    end

    subject { described_class.new.perform(params) }

    before do
      Sidekiq::Testing.fake!
      create(:accounts_user, account: account, user: user_a)
      create(:accounts_user, account: account, user: user_b)
    end

    it "triggers correct jobs with correct params" do
      subject

      # Not querying users/groups for some reason....
      hubspot_contact_traits_jobs = Connections::HubspotContactTraitsWorker.jobs
      expect(hubspot_contact_traits_jobs.size).to equal(1)
      expect(hubspot_contact_traits_jobs[0]["args"].first).to eq({
        "api_key" => product.api_key,
        "credentials" => credentials,
        "users" => []
      })

      hubspot_company_traits_jobs = Connections::HubspotCompanyTraitsWorker.jobs
      expect(hubspot_company_traits_jobs.size).to equal(1)
      expect(hubspot_company_traits_jobs[0]["args"].first).to eq({
        "api_key" => product.api_key,
        "credentials" => credentials,
        "groups" => []
      })
    end
  end
end
