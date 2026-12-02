import pluginRss from "@11ty/eleventy-plugin-rss";

const formatoData = (opzioni) => {
  const fmt = new Intl.DateTimeFormat("it-IT", { ...opzioni, timeZone: "UTC" });
  return (data) => fmt.format(new Date(data));
};

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(pluginRss);

  // Tutte le pagine usano lo stesso layout, salvo diversa indicazione.
  eleventyConfig.addGlobalData("layout", "base.njk");

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  // Date in italiano: "1 dic 2026" e formato ISO per l'attributo datetime.
  eleventyConfig.addFilter("dataIt", formatoData({ dateStyle: "medium" }));
  eleventyConfig.addFilter("dataIso", (data) =>
    new Date(data).toISOString().slice(0, 10)
  );

  // Collezioni: dalla più recente alla più vecchia. Le bozze (draft: true)
  // sono escluse da Eleventy nella build di produzione.
  const perData = (a, b) => b.date - a.date;
  eleventyConfig.addCollection("blog", (api) =>
    api.getFilteredByGlob("./src/blog/*.md").sort(perData)
  );
  eleventyConfig.addCollection("essay", (api) =>
    api.getFilteredByGlob("./src/essay/*.md").sort(perData)
  );
  eleventyConfig.addCollection("scritti", (api) =>
    [
      ...api.getFilteredByGlob("./src/blog/*.md"),
      ...api.getFilteredByGlob("./src/essay/*.md"),
    ].sort(perData)
  );

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    // Le note di Obsidian non vengono trattate come template:
    // eventuali {{ }} o {% %} nel testo restano testo.
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}
