const { DateTime } = require("luxon");

// Count the words in a rendered day, ignoring HTML tags.
function wordCount(html) {
    const text = String(html || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&[a-z#0-9]+;/gi, " ")
        .trim();
    return text ? text.split(/\s+/).length : 0;
}

module.exports = function (eleventyConfig) {

    eleventyConfig.addPassthroughCopy('./src/style.css');
    eleventyConfig.addPassthroughCopy('./src/fonts.css');
    eleventyConfig.addPassthroughCopy('./src/assets');
    eleventyConfig.addPassthroughCopy('./src/scripts');

    eleventyConfig.addFilter("dayDate", (dateObj) => {
        return DateTime.fromJSDate(dateObj).toLocaleString(DateTime.DATE_MED);
    });
    eleventyConfig.addFilter("kabab", (str) => {
        return String(str)
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")   // any run of non-alphanumerics becomes one hyphen
            .replace(/^-+|-+$/g, "");      // strip leading/trailing hyphens
    });

    // MARK: HOME PAGE FILTERS

    eleventyConfig.addFilter("wordCount", (day) => wordCount(day.templateContent));

    // Total words over a list of days.
    eleventyConfig.addFilter("totalWords", (days) =>
        days.reduce((sum, day) => sum + wordCount(day.templateContent), 0)
    );

    // The `n` days with the most written notes, largest first.
    eleventyConfig.addFilter("biggest", (days, n = 5) =>
        [...days]
            .map((day) => ({ day, words: wordCount(day.templateContent) }))
            .sort((a, b) => b.words - a.words)
            .slice(0, n)
    );

    // Only the days that have a given front matter field, e.g. `discovery`.
    eleventyConfig.addFilter("withField", (days, field) =>
        days.filter((day) => day.data[field])
    );

    // Newest first, grouped per month: [{ label: "December 2026", days: [...] }]
    eleventyConfig.addFilter("byMonth", (days) => {
        const groups = [];
        [...days].reverse().forEach((day) => {
            const label = DateTime.fromJSDate(day.date).toFormat("LLLL yyyy");
            const last = groups[groups.length - 1];
            if (last && last.label === label) {
                last.days.push(day);
            } else {
                groups.push({ label, days: [day] });
            }
        });
        return groups;
    });

    return {
        pathPrefix: "/i-love-web/",

        dir: {
            input: "src",
            output: "public"
        }
    };
}
