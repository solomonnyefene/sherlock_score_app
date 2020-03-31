require 'draftjs_exporter/entities/link'

# Public: Responsible for handling transformations of the WYSIWYG fields
#         into suitable output formats, eg. HTML.
class WysiwygFormatter
  def initialize(content)
    self.content = content&.deep_symbolize_keys.tap do |c|
      c&.key?(:blocks) && c[:blocks].each do |block|
        block[:inlineStyleRanges] = [] if block[:inlineStyleRanges].first == ""
        block[:entityRanges] = [] if block[:entityRanges]&.first == ""
      end
    end
  end

  # Public: Output the DraftJS WYSIWYG content as HTML.
  #
  # Returns String
  def to_html
    return '' if content.nil?
    formatter.call(content)
  end

  private

  attr_accessor :content

  def formatter
    @formatter ||= DraftjsExporter::HTML.new(config)
  end

  def config
    {
      entity_decorators: {
        'EMAIL-DATA' => Proc.new { |parent, _| parent },
        'LINK' => DraftjsExporter::Entities::Link.new(className: 'link')
      },
      block_map: {
        'ordered-list-item' => {
          element: 'li',
          wrapper: ['ol', { className: 'list-decimal' }]
        },
        'unordered-list-item' => {
          element: 'li',
          wrapper: ['ul', { className: 'list-disc' }]
        },
        'unstyled' => { element: 'p' }
      },
      style_map: {
        'BOLD' => { fontWeight: 'bold' },
        'ITALIC' => { fontStyle: 'italic' },
        'UNDERLINE' => { textDecoration: 'underline' }
      }
    }
  end
end
