# https://github.com/ignitionworks/draftjs_exporter
require 'draftjs_exporter/entities/link'

# Public: Responsible for handling transformations of the WYSIWYG fields
#         into suitable output formats, eg. HTML.
class WysiwygFormatter
  def initialize(content, params = {})
    self.content =
      content&.deep_symbolize_keys.tap do |c|
        c&.key?(:blocks) &&
          c[:blocks].each do |block|
            if block[:inlineStyleRanges].first == ''
              block[:inlineStyleRanges] = []
            end
            if block[:text] == '' && block[:depth] == 0
              block[:type] = 'line-break'
            end
            block[:entityRanges] = [] if block[:entityRanges]&.first == ''
          end
      end
    self.params = params
  end

  # Public: Output the DraftJS WYSIWYG content as HTML.
  #
  # Returns String
  def to_html
    return '' if content.nil?
    content_with_params
  end

  private

  attr_accessor :content, :params

  def content_as_html
    @content_as_html ||= formatter.call(content)
  end

  def content_with_params
    return content_as_html if params.keys.length.zero?
    @content_with_params = content_as_html
    params.each do |key, value|
      @content_with_params.sub!("{{#{key}}}", value || '')
    end
    @content_with_params
  end

  def formatter
    @formatter ||= DraftjsExporter::HTML.new(config)
  end

  def config
    {
      entity_decorators: {
        'EMAIL-DATA' => Proc.new { |parent, _| parent },
        'LINK' =>
          DraftjsExporter::Entities::Link.new(
            className: 'text-sherlockBlue underline'
          )
      },
      block_map: {
        'ordered-list-item' => {
          element: 'li', wrapper: ['ol', { className: 'list-decimal' }]
        },
        'paragraph' => { element: 'p' },
        'unordered-list-item' => {
          element: 'li', wrapper: ['ul', { className: 'list-disc' }]
        },
        'unstyled' => { element: 'div' },
        'line-break' => { element: 'br' },
      },
      style_map: {
        'BOLD' => { fontWeight: 'bold' },
        'ITALIC' => { fontStyle: 'italic' },
        'UNDERLINE' => { textDecoration: 'underline' }
      }
    }
  end
end
