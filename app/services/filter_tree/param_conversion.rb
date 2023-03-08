module FilterTree
  module ParamConversion
    def convert_kwargs_to_camel_case!(attrs)
      puts attrs
      attrs.deep_transform_keys! { |key| key.to_s.camelize(:lower).to_sym }
    end
  end
end
