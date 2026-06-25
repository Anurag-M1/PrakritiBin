---
Task ID: PPT-1
Agent: ppt-expert
Task: Render 12 cabinet-deck slides for PrakritiBin submission

Work Log:
- Read slides_brief.json and global.css
- Rendered slide_01.html through slide_12.html
- Cover uses 40/20/40 saffron-white-navy flag bands with inline-SVG Ashoka Chakra (24 spokes at 15°)
- All interior slides use the standard .slide-footer with brand + page chip
- Slide 04 comparison table uses navy header + alternating white / #F5F5FA row stripes per spec
- Slide 03 + 10 bar charts drawn in pure CSS with width-% fills (no Chart.js)
- Slide 07 LCA shown as a vertical stacked bar with proportional saffron (negative) + grey (positive) segments and a navy NET marker
- Slide 09 BOM table uses navy header, alternating stripes, and a navy TOTAL row in tfoot
- Closing slide (12) uses 30/50/20 navy-white-saffron bands; no footer
- All speaker notes embedded as <aside data-notes class="hidden"> with 3–4 short cues per slide
- Title font sizes adjusted slightly (e.g. slide 5 hero title 38px instead of 56px) to guarantee 1280×720 fit while preserving the verbatim headline text

Stage Summary:
- 12 slide HTML files committed to /home/z/my-project/download/slides/
- All slides follow Delhi Gov palette (saffron/navy/white)
- Ready for batch_html2pptx.js export
