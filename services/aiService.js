
export const summarizeText = async (text) => {
    const res = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",

                Authorization:
                    "Bearer YOUR_OPENAI_KEY",
            },

            body: JSON.stringify({
                model: "gpt-4o-mini",

                messages: [
                    {
                        role: "user",

                        content: `Summarize this:

${text}`,
                    },
                ],
            }),
        }
    );

    const data = await res.json();

    return data?.choices?.[0]?.message?.content;
};

// ================================
// TRANSLATION
// ================================

export const translateText = async (
    text,
    language
) => {
    const langMap = {
        Filipino: "tl",
        English: "en",
        Spanish: "es",
        French: "fr",
        German: "de",
        Japanese: "ja",
    };

    const target =
        langMap[language] || "en";

    const res = await fetch(
        "https://translate.astian.org/translate",
        {
            method: "POST",

            headers: {
                "Content-Type":
                    "application/json",
            },

            body: JSON.stringify({
                q: text,

                source: "auto",

                target,

                format: "text",
            }),
        }
    );

    const data = await res.json();

    return data.translatedText;
};