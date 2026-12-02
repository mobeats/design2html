import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const raw = body?.file_urls ?? (body?.file_url ? [body.file_url] : []);
    const fileUrls = Array.isArray(raw)
      ? raw.filter((u) => typeof u === 'string' && /^https?:\/\//.test(u))
      : [];
    if (fileUrls.length === 0) {
      return Response.json({ error: 'Kein gültiges Bild übergeben.' }, { status: 400 });
    }
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are an expert frontend developer. Analyze the provided design screenshot(s) and generate complete, production-ready HTML and CSS that reproduces this design as faithfully as possible. ${fileUrls.length > 1 ? 'Multiple screenshots are provided (e.g. different sections, pages, or states) — combine them into ONE coherent, complete website. The first image is the primary design; use the others to fill in additional sections, pages or detail views.' : ''}

REQUIREMENTS FOR THE CSS:
1. Start with a modern CSS reset (box-sizing: border-box, margin/padding 0, etc.).
2. Define all detected colors, fonts and spacing as CSS custom properties (:root variables) at the top, e.g. --color-primary, --color-bg, --font-heading, --space-unit. Use these variables throughout — never hardcode hex values in rules.
3. Use modern CSS: flexbox and/or grid for layout, never floats or tables.
4. Fully responsive: use relative units (rem, %, clamp, vw/vh) and media queries for breakpoints (mobile-first or desktop-down — your choice, but it must adapt cleanly to mobile, tablet and desktop).
5. Semantic class names (BEM-style or clear kebab-case), no inline styles, no !important.
6. Include hover/focus states for interactive elements (links, buttons) and accessible focus outlines.
7. Typography: set a base font-size, line-height and a clear type scale with headings.
8. Spacing: consistent vertical rhythm, generous padding, no magic numbers.
9. Images: max-width: 100%, height: auto, object-fit where appropriate.
10. Organize CSS in clear sections with comments: Reset, Variables, Base, Layout, Components, Responsive.
11. Output clean, well-formatted, readable CSS — no minified single-liners.

REQUIREMENTS FOR THE HTML:
- Only the inner-body HTML (no doctype/html/head/body tags).
- Semantic HTML5 elements (header, nav, main, section, article, footer, etc.).
- Alt text on images, aria labels where needed.
- IMPORTANT — IMAGES: Every image, photo, illustration, logo or visual element you detect in the design MUST become a real <img> tag with a working src URL. Use https://images.unsplash.com/photo-XXXX URLs (real Unsplash photo IDs you know exist) that match the content/subject of the detected image as closely as possible. NEVER use placeholder text, empty src, data:, or broken/relative paths. If the design shows a hero image, a product photo, an avatar, a gallery, etc., each one gets its own <img> with a real Unsplash URL. When in doubt, prefer a relevant Unsplash photo over leaving a blank box.

Return JSON with: "html" (inner-body HTML), "css" (all CSS following the rules above), "analysis" (a concise German description of the detected layout, colors, typography and components).`,
      file_urls: fileUrls,
      response_json_schema: {
        type: 'object',
        properties: {
          html: { type: 'string' },
          css: { type: 'string' },
          analysis: { type: 'string' }
        },
        required: ['html', 'css', 'analysis']
      }
    });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message || 'Generierung fehlgeschlagen' }, { status: 500 });
  }
}