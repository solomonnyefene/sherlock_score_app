# Public: Transforms a set of params into the format our queries
#         expect to receive for sorting.
class SortParam
  # Public: Create an instance of SortParam with the given attributes.
  #
  # format - A Symbol of the expected format, either :csv or :json.
  # params - A Hash of params with the following keys:
  #          :by     - The String field to sort by, defaults to 'score'.
  #          :limit  - The Integer of how many records to return.
  #          :offset - The Integer to use as the offset in the query.
  #          :order  - The Symbol for the direction to order the results in.
  #
  # Returns instance of SortParam
  def initialize(format: :json, params:)
    self.format = format
    self.params = params
  end

  # Public: Returns the params as a Hash.
  #
  # Returns Hash
  def to_h
    @base ||= begin
                base = {
                  desc: desc?,
                  order_by: order_by,
                }
                return base if csv?

                base.merge(
                  limit: params[:limit] || 50,
                  offset: params[:offset] || 0
                )
              end
  end

  private

    attr_accessor :format, :params

    def csv?
      format.to_sym == :csv
    end

    def desc?
      return true unless params[:order].present?
      params[:order]&.downcase&.to_sym == :desc
    end

    def order_by
      params[:by]&.to_sym || :score
    end
end
