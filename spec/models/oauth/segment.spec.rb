require "rails_helper"

RSpec.describe Oauth::Segment do
  let(:user) { create(:user, :registered) }
  let(:request) do
    instance_double(
      "request",
      env: {
        "omniauth.auth" => OmniAuth::AuthHash.new(name: "segment", credentials: {
          access_token: "token"
        })
      }
    )
  end

  before do
    @segment = Oauth::Segment.new(request, nil, user)
  end

  it "creates and updates connection record with segment credentials" do
    expect { @segment.update_connection(nil) }
      .to(change { @segment.connection.credentials })
  end
end
