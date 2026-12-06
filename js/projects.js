/*
 * The projects listed in the "Projects" panel, in display order.
 *
 * TO ADD A PROJECT
 *   1. Copy projects/_template.html to projects/<project-name>/index.html
 *      and fill in the page.
 *   2. Add an entry below. Every page's panel updates automatically.
 *
 *   title    - name shown in the panel and on the page
 *   summary  - one short line under the title
 *   path     - the project's folder, relative to the site root, ending in "/"
 *   sections - optional [label, id] pairs; shown under the project while you
 *              are on its page, linking to <section id="..."> on that page
 */
window.QC_PROJECTS = [
  {
    title: "High Entropy Alloys for Hydrogen Storage",
    summary: "HEA Query presentation, news, and research",
    path: "projects/hea-hydrogen-storage/",
    sections: [
      ["Presentation", "presentation"],
      ["In the news", "in-the-news"],
      ["Related research", "related-research"]
    ]
  },
  {
    title: "Data Center Construction",
    summary: "Small data centers as building products",
    path: "projects/data-center-construction/",
    sections: [
      ["Document", "document"]
    ]
  }
];
