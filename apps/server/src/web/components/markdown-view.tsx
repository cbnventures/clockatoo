import type {
  Web_Components_MarkdownView_MarkdownView_Blocks,
  Web_Components_MarkdownView_MarkdownView_FlushList,
  Web_Components_MarkdownView_MarkdownView_Lines,
  Web_Components_MarkdownView_MarkdownView_ListItems,
  Web_Components_MarkdownView_MarkdownView_Props,
  Web_Components_MarkdownView_MarkdownView_Returns,
  Web_Components_MarkdownView_MarkdownView_Trimmed,
  Web_Components_MarkdownView_RenderInlineBold_Parts,
  Web_Components_MarkdownView_RenderInlineBold_Returns,
  Web_Components_MarkdownView_RenderInlineBold_Text,
} from '@/types/web/components/markdown-view.d.ts';

/**
 * Markdown View - Markdown View.
 *
 * Safely renders the staff notice Markdown (headings, bullet lists, paragraphs,
 * and bold spans) into React elements without injecting raw HTML.
 *
 * @param {Web_Components_MarkdownView_MarkdownView_Props} props - Props.
 *
 * @returns {Web_Components_MarkdownView_MarkdownView_Returns}
 *
 * @since 1.0.0
 */
export function MarkdownView(props: Web_Components_MarkdownView_MarkdownView_Props): Web_Components_MarkdownView_MarkdownView_Returns {
  const lines: Web_Components_MarkdownView_MarkdownView_Lines = props['markdown'].split('\n');
  const blocks: Web_Components_MarkdownView_MarkdownView_Blocks = [];
  let listItems: Web_Components_MarkdownView_MarkdownView_ListItems = [];
  /**
   * Markdown View - Markdown View - Flush List.
   *
   * Flushes any accumulated bullet lines into one unordered list element before
   * starting a new heading or paragraph block.
   *
   * @param {string} keyPrefix - Key prefix.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const flushList: Web_Components_MarkdownView_MarkdownView_FlushList = (keyPrefix) => {
    if (listItems.length === 0) {
      return;
    }

    const items: Web_Components_MarkdownView_MarkdownView_ListItems = listItems;

    listItems = [];

    blocks.push(
      <ul className="notice-list" key={keyPrefix}>
        {items.map((item, itemIndex) => (
          <li key={`${keyPrefix}-${String(itemIndex)}`}>
            {renderInlineBold(item)}
          </li>
        ))}
      </ul>,
    );

    return;
  };

  for (let index = 0; index < lines.length; index += 1) {
    const trimmed: Web_Components_MarkdownView_MarkdownView_Trimmed = (lines[index] ?? '').trim();

    if (trimmed === '') {
      flushList(`list-${String(index)}`);

      continue;
    }

    if (trimmed.startsWith('- ') === true) {
      listItems.push(trimmed.slice(2));

      continue;
    }

    flushList(`list-before-${String(index)}`);

    if (trimmed.startsWith('### ') === true) {
      blocks.push(<h4 className="notice-h3" key={`h3-${String(index)}`}>{renderInlineBold(trimmed.slice(4))}</h4>);
    } else if (trimmed.startsWith('## ') === true) {
      blocks.push(<h3 className="notice-h2" key={`h2-${String(index)}`}>{renderInlineBold(trimmed.slice(3))}</h3>);
    } else if (trimmed.startsWith('# ') === true) {
      blocks.push(<h2 className="notice-h1" key={`h1-${String(index)}`}>{renderInlineBold(trimmed.slice(2))}</h2>);
    } else {
      blocks.push(<p className="notice-p" key={`p-${String(index)}`}>{renderInlineBold(trimmed)}</p>);
    }
  }

  flushList('list-end');

  return <div className="notice-markdown">{blocks}</div>;
}

/**
 * Markdown View - Render Inline Bold.
 *
 * Splits text on ** markers into plain strings and strong elements so bold
 * labels inside the staff notice render cleanly.
 *
 * @param {Web_Components_MarkdownView_RenderInlineBold_Text} text - Text.
 *
 * @returns {Web_Components_MarkdownView_RenderInlineBold_Returns}
 *
 * @since 1.0.0
 */
function renderInlineBold(text: Web_Components_MarkdownView_RenderInlineBold_Text): Web_Components_MarkdownView_RenderInlineBold_Returns {
  const parts: Web_Components_MarkdownView_RenderInlineBold_Parts = text.split('**');

  return parts.map((part, index) => ((index % 2 === 1) ? <strong key={`b-${String(index)}`}>{part}</strong> : part));
}
