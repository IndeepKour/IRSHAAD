/**
 * Client-side text pagination.
 *
 * The editor lets people write into a fixed-size card, and the reader shows
 * cards at a fixed aspect ratio. If the words do not fit, we split them into
 * continuation pages instead of letting them spill outside the card.
 *
 * Measurement uses a hidden DOM probe so the real font, size, line-height and
 * letter-spacing of the card are respected (canvas metrics are close but not
 * identical to how the browser lays out text).
 */

export type TextFitStyle = {
  width: number;
  height: number;
  fontFamily: string;
  fontSize: string;
  fontWeight?: string;
  fontStyle?: string;
  lineHeight: string;
  letterSpacing?: string;
};

let probe: HTMLDivElement | null = null;

function getProbe(): HTMLDivElement | null {
  if (typeof document === "undefined") return null;

  if (!probe) {
    probe = document.createElement("div");
    probe.setAttribute("aria-hidden", "true");
    probe.style.position = "fixed";
    probe.style.left = "-10000px";
    probe.style.top = "0";
    probe.style.visibility = "hidden";
    probe.style.pointerEvents = "none";
    probe.style.zIndex = "-1";
    probe.style.boxSizing = "border-box";
    probe.style.padding = "0";
    probe.style.margin = "0";
    probe.style.overflow = "hidden";
    probe.style.whiteSpace = "pre-wrap";
    probe.style.overflowWrap = "break-word";
    probe.style.wordBreak = "break-word";
    document.body.appendChild(probe);
  }

  return probe;
}

export function measureTextHeight(
  text: string,
  style: TextFitStyle
): number {
  const element = getProbe();

  if (!element || style.width <= 0 || style.height <= 0) return 0;

  element.style.width = `${style.width}px`;
  element.style.fontFamily = style.fontFamily;
  element.style.fontSize = style.fontSize;
  element.style.fontWeight = style.fontWeight ?? "normal";
  element.style.fontStyle = style.fontStyle ?? "normal";
  element.style.lineHeight = style.lineHeight;
  element.style.letterSpacing = style.letterSpacing ?? "normal";
  element.textContent = text.length > 0 ? text : " ";

  return element.scrollHeight;
}

export function textFits(text: string, style: TextFitStyle): boolean {
  return measureTextHeight(text, style) <= style.height;
}

/**
 * Split `text` into the smallest number of pages that fit `style.height`.
 * Whitespace between words is preserved, so paragraph breaks survive.
 */
export function splitTextToFit(
  text: string,
  style: TextFitStyle
): string[] {
  const clean = text.replace(/\r\n/g, "\n");

  if (!clean.trim()) return clean ? [clean] : [];

  if (textFits(clean, style)) return [clean];

  const tokens = clean.split(/(\s+)/).filter((token) => token.length > 0);
  const pages: string[] = [];
  let start = 0;

  while (start < tokens.length) {
    // Never start a page with whitespace.
    if (!tokens[start].trim()) {
      start += 1;
      continue;
    }

    let low = start + 1;
    let high = tokens.length;
    let best = start;

    while (low <= high) {
      const mid = (low + high) >> 1;
      const candidate = tokens.slice(start, mid).join("").trimEnd();

      if (textFits(candidate, style)) {
        best = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    if (best === start) {
      // A single word is taller than the page. Split it by characters so we
      // still make progress instead of looping forever.
      const token = tokens[start];
      let lowChar = 1;
      let highChar = token.length - 1;
      let bestChar = 0;

      while (lowChar <= highChar) {
        const midChar = (lowChar + highChar) >> 1;
        const candidate = token.slice(0, midChar);

        if (textFits(candidate, style)) {
          bestChar = midChar;
          lowChar = midChar + 1;
        } else {
          highChar = midChar - 1;
        }
      }

      const take = Math.max(1, bestChar);
      pages.push(token.slice(0, take));

      const remainder = token.slice(take);

      if (remainder) {
        tokens[start] = remainder;
      } else {
        start += 1;
      }

      continue;
    }

    const page = tokens.slice(start, best).join("").trim();

    if (page) pages.push(page);

    start = best;
  }

  return pages.length > 0 ? pages : [clean];
}

/** Read the usable text box (inside padding) and type styles of an element. */
export function textFitStyleFromElement(
  element: HTMLElement
): TextFitStyle {
  const computed = window.getComputedStyle(element);
  const number = (value: string) => Number.parseFloat(value) || 0;

  return {
    width: Math.max(
      0,
      element.clientWidth -
        number(computed.paddingLeft) -
        number(computed.paddingRight)
    ),
    height: Math.max(
      0,
      element.clientHeight -
        number(computed.paddingTop) -
        number(computed.paddingBottom)
    ),
    fontFamily: computed.fontFamily,
    fontSize: computed.fontSize,
    fontWeight: computed.fontWeight,
    fontStyle: computed.fontStyle,
    lineHeight: computed.lineHeight,
    letterSpacing: computed.letterSpacing,
  };
}
