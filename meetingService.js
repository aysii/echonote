const translate = async (lang) => {
    const input = combinedText();

    if (!input) {
        alert("Nothing to translate");
        return;
    }

    setTranslated("Translating...");

    const output =
        await translateText(input, lang);

    setTranslated(output);
};