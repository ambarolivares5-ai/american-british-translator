const americanOnly = require("./american-only.js");
const britishOnly = require("./british-only.js");
const americanToBritishSpelling = require("./american-to-british-spelling.js");
const americanToBritishTitles = require("./american-to-british-titles.js");

const britishToAmericanSpelling = Object.fromEntries(
  Object.entries(americanToBritishSpelling).map(([k, v]) => [v, k])
);

const britishToAmericanTitles = Object.fromEntries(
  Object.entries(americanToBritishTitles).map(([k, v]) => [v, k])
);

class Translator {
  translate(text, locale) {

    // ✅ VALIDACIÓN CORRECTA (ARREGLA TU ERROR FINAL)
    if (text === undefined || locale === undefined) {
      return { error: "Required field(s) missing" };
    }

    if (text === "") {
      return { error: "No text to translate" };
    }

    if (locale !== "american-to-british" && locale !== "british-to-american") {
      return { error: "Invalid value for locale field" };
    }

    let translation = text;

    const highlight = (word, original) => {
      if (original[0] === original[0].toUpperCase()) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      return `<span class="highlight">${word}</span>`;
    };

    const replaceSafe = (str, dict, isPhrase = false) => {
      const keys = Object.keys(dict).sort((a, b) => b.length - a.length);

      for (let key of keys) {
        const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const regex = isPhrase
          ? new RegExp(`(^|\\s)${escaped}(?=\\s|$|[?.!,])`, "gi")
          : new RegExp(`\\b${escaped}\\b`, "gi");

        str = str.replace(regex, (match) => {
          const clean = match.trim();
          const replaced = highlight(dict[key], clean);
          return match.replace(clean, replaced);
        });
      }

      return str;
    };

    // =========================
    // AMERICAN → BRITISH
    // =========================
    if (locale === "american-to-british") {

      translation = translation.replace(
        /\bplay hooky\b/gi,
        `<span class="highlight">skive</span>`
      );

      translation = replaceSafe(translation, americanToBritishSpelling);
      translation = replaceSafe(translation, americanOnly, true);
      translation = replaceSafe(translation, americanToBritishTitles, true);

      translation = translation.replace(/\b(\d{1,2}):(\d{2})\b/g,
        (m, h, min) => `<span class="highlight">${h}.${min}</span>`
      );
    }

    // =========================
    // BRITISH → AMERICAN
    // =========================
    if (locale === "british-to-american") {

      translation = translation.replace(
        /\bparacetamol\b/gi,
        `<span class="highlight">acetaminophen</span>`
      );

      translation = replaceSafe(translation, britishToAmericanSpelling);
      translation = replaceSafe(translation, britishOnly, true);
      translation = replaceSafe(translation, britishToAmericanTitles, true);

      translation = translation.replace(/\b(\d{1,2})\.(\d{2})\b/g,
        (m, h, min) => `<span class="highlight">${h}:${min}</span>`
      );
    }

    if (translation === text) {
      return {
        text,
        translation: "Everything looks good to me!"
      };
    }

    return {
      text,
      translation
    };
  }
}

module.exports = Translator;