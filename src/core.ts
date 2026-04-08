export default class I18n<const L extends readonly string[], Texts extends Record<L[number], Record<string, unknown>>> {

    readonly locales: L;
    private currentLocale: L[number];
    readonly texts: Texts;

    constructor(locales: L, defaultLocale: L[number], texts: Texts) {
        this.locales = locales;
        this.currentLocale = defaultLocale;
        this.texts = texts;
    }

    public changeLocale(newLocale: L[number]) {
        this.currentLocale = newLocale;
    }

    private replaceText(
        text: string,
        interpolableEntries?: Record<string, any>
    ): string {
        if (!interpolableEntries) return text;

        return text.replace(/\{(.*?)\}/g, (_, key: string) => {
            if (key in interpolableEntries) {
                const val = interpolableEntries[key];
                return val === null || val === undefined ? "" : String(val);
            }
            throw new Error(`Missing interpolation value for key: ${key}`);
        });
    }

    private crawlTexts(
        path: PathsToStrings<Texts[L[number]]>,
        interpolableEntries?: Record<string, any>
    ): string {
        const split = path.split(".");
        let currentObj: unknown = this.texts[this.currentLocale];

        for (const key of split) {
            if (typeof currentObj !== "object" || currentObj === null) {
                return String(currentObj);
            }
            currentObj = (currentObj as Record<string, unknown>)[key];
        }

        if (typeof currentObj === "string") {
            return this.replaceText(currentObj, interpolableEntries);
        }

        if (typeof currentObj === "number" || typeof currentObj === "boolean") {
            return String(currentObj);
        }

        if (typeof currentObj === "object") {
            throw new Error(`Invalid i18n leaf at path: ${path}`);
        }

        return "";
    }

    public t(path: PathsToStrings<Texts[L[number]]>, interpolableEntries?: Record<string, any>): string {
        return this.crawlTexts(path, interpolableEntries);
    }
};

type LeafPaths<T, P extends string = ''> =
    T extends string ? P :
        T extends object ? {
                [K in Extract<keyof T, string>]: LeafPaths<T[K], P extends '' ? K : `${P}.${K}`>
            }[Extract<keyof T, string>] :
            never;

type PathsToStrings<T> = LeafPaths<T>;
