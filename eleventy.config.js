import path from "node:path";

const PREFISSO = process.env.PATH_PREFIX || "/";
const CARTELLA_INPUT = "src";

// Riscrive i link Markdown a file .md (es. [x](staticfeed.md), quelli che
// Enveloppe crea dai wikilink) negli indirizzi veri del sito, prefisso incluso.
export function riscriviLinkMd(contenuto, percorsoNota, prefisso = PREFISSO) {
  const cartellaNota = path.posix.dirname(percorsoNota.replace(/^\.\//, ""));
  return contenuto.replace(
    /\]\(([^)\s#]+?)\.md(#[^)\s]*)?(?=[)\s])/g,
    (tutto, destinazione, ancora = "") => {
      if (/^[a-z][a-z0-9+.-]*:/i.test(destinazione) || destinazione.startsWith("//")) {
        return tutto; // link esterno
      }
      let relativo = decodeURIComponent(destinazione);
      relativo = relativo.startsWith("/")
        ? relativo.slice(1)
        : path.posix.join(cartellaNota, relativo);
      relativo = path.posix.normalize(relativo);
      if (!relativo.startsWith(CARTELLA_INPUT + "/")) return tutto;
      relativo = relativo.slice(CARTELLA_INPUT.length + 1);
      if (relativo === "index") relativo = "";
      else if (relativo.endsWith("/index")) relativo = relativo.slice(0, -5);
      else relativo += "/";
      const base = prefisso.endsWith("/") ? prefisso : prefisso + "/";
      return "](" + base + encodeURI(relativo) + ancora;
    }
  );
}

const formatoData = (opzioni) => {
  const fmt = new Intl.DateTimeFormat("it-IT", { ...opzioni, timeZone: "UTC" });
  return (data) => fmt.format(new Date(data));
};

export default function (eleventyConfig) {
  // Prima del rendering, i link a file .md diventano indirizzi del sito.
  eleventyConfig.addPreprocessor("link-md", "md", (data, contenuto) =>
    riscriviLinkMd(contenuto, data.page.inputPath)
  );

  // Tutte le pagine usano lo stesso layout, salvo diversa indicazione.
  eleventyConfig.addGlobalData("layout", "base.njk");

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  // Date in italiano: "1 dic 2026" e formato ISO per l'attributo datetime.
  eleventyConfig.addFilter("dataIt", formatoData({ dateStyle: "medium" }));
  eleventyConfig.addFilter("dataIso", (data) =>
    new Date(data).toISOString().slice(0, 10)
  );

  // Filtri per il feed RSS (Atom)
  eleventyConfig.addFilter("urlAssoluto", (percorso, base) =>
    new URL(percorso, base).href
  );
  eleventyConfig.addFilter("dataRfc3339", (data) =>
    new Date(data).toISOString()
  );
  eleventyConfig.addFilter("ultimaData", (voci) =>
    new Date(
      voci.length ? Math.max(...voci.map((v) => v.date)) : Date.now()
    ).toISOString()
  );
  eleventyConfig.addFilter("htmlAssoluto", (html, base) =>
    (html || "").replace(/(href|src)="([^"]*)"/g, (tutto, attr, valore) => {
      try {
        return `${attr}="${new URL(valore, base).href}"`;
      } catch {
        return tutto;
      }
    })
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
