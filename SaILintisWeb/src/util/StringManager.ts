export function pathToSentenceCase(path: string): string {
    let purePath: string = path.slice(1);
    let words: string[] = purePath.split("-");
    let len: number = words.length;
    let counter = 0;
    let result = "";
    while (counter < len) {
        result += toUpperCase(words[counter]);
        if (counter < len)
            result += " "

        counter++;
    }

    return result;
}

export function sentenceCase(path: string): string {
    let words: string[] = path.split("-");
    let len: number = words.length;
    let counter = 0;
    let result = "";
    while (counter < len) {
        result += toUpperCase(words[counter]);
        if (counter < len)
            result += " "

        counter++;
    }

    return result;
}

export function toUpperCase(word: string): string {
    let arr: string[] = word.split("");

    arr[0] = arr[0].toUpperCase();
    word = arr.join("");
    
    return word;
}

export const currencyFormat = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
