RSpec.shared_examples_for :no_results do
  it "is empty" do
    expect(subject).to be_empty
  end
end
