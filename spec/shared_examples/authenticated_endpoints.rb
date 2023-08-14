RSpec.shared_examples_for :authenticated_endpoints do
  context "when unauthorized" do
    it "renders an error" do
      subject

      expect(response.status).to eq 401
      expect(Oj.load(response.body, symbol_keys: true)).to eq(
        error: "You need to sign in or sign up before continuing."
      )
    end
  end
end
