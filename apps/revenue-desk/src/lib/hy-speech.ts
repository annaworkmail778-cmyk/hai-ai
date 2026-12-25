/* Armenian text for speech: numbers in words, phone numbers digit by digit, Latin names in Armenian letters.
   A voice reads "164 000" or "+374 00 100 204" unreliably; written-out words are read as meant. */

const ONES = ["զրո", "մեկ", "երկու", "երեք", "չորս", "հինգ", "վեց", "յոթ", "ութ", "ինը"];
const TEENS = ["տասը", "տասնմեկ", "տասներկու", "տասներեք", "տասնչորս", "տասնհինգ", "տասնվեց", "տասնյոթ", "տասնութ", "տասնինը"];
const TENS = ["", "", "քսան", "երեսուն", "քառասուն", "հիսուն", "վաթսուն", "յոթանասուն", "ութսուն", "իննսուն"];

/** 0–999 in words; 100 is «հարյուր», not «մեկ հարյուր». */
function below1000(n: number): string {
  const h = Math.floor(n / 100), r = n % 100;
  const parts: string[] = [];
  if (h) parts.push(h === 1 ? "հարյուր" : `${ONES[h]} հարյուր`);
  if (r >= 20) parts.push(TENS[Math.floor(r / 10)] + (r % 10 ? ONES[r % 10] : ""));
  else if (r >= 10) parts.push(TEENS[r - 10]);
  else if (r || !h) parts.push(ONES[r]);
  return parts.join(" ");
}

/** Whole number in Armenian words: 164000 → «հարյուր վաթսունչորս հազար». */
export function hyNumber(value: number): string {
  let n = Math.round(Math.abs(value));
  if (n === 0) return ONES[0];
  const parts: string[] = [];
  const bn = Math.floor(n / 1e9); n %= 1e9;
  const mn = Math.floor(n / 1e6); n %= 1e6;
  const th = Math.floor(n / 1e3); n %= 1e3;
  if (bn) parts.push(`${below1000(bn)} միլիարդ`);
  if (mn) parts.push(`${below1000(mn)} միլիոն`);
  if (th) parts.push(th === 1 ? "հազար" : `${below1000(th)} հազար`);
  if (n) parts.push(below1000(n));
  return (value < 0 ? "մինուս " : "") + parts.join(" ");
}

/** Ordinal: 1 → «առաջին», 7 → «յոթերորդ», 9 → «իններորդ», 10 → «տասներորդ». */
export function hyOrdinal(n: number): string {
  const special: Record<number, string> = { 1: "առաջին", 2: "երկրորդ", 3: "երրորդ", 4: "չորրորդ" };
  if (special[n]) return special[n];
  const w = hyNumber(n);
  return w.endsWith("ը") ? `${w.slice(0, -1)}ներորդ` : `${w}երորդ`;
}

/** Phone number read digit by digit in local form: «+374 00 100 204» → «զրո զրո զրո, մեկ զրո զրո, երկու զրո չորս». */
export function hyPhone(phone: string): string {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("374") && d.length === 11) d = `0${d.slice(3)}`;
  const groups = d.length === 9 ? [d.slice(0, 3), d.slice(3, 6), d.slice(6)] : d.match(/.{1,3}/g) ?? [];
  return groups.map((g) => [...g].map((c) => ONES[+c]).join(" ")).join(", ");
}

const LETTER_NAMES: Record<string, string> = {
  A: "էյ", B: "բի", C: "սի", D: "դի", E: "ի", F: "էֆ", G: "ջի", H: "էյչ", I: "այ", J: "ջեյ", K: "քեյ", L: "էլ", M: "էմ",
  N: "էն", O: "օու", P: "փի", Q: "քյու", R: "առ", S: "էս", T: "թի", U: "յու", V: "վի", W: "դաբլյու", X: "էքս", Y: "ուայ", Z: "զի",
};
const DIGRAPHS: [string, string][] = [["sh", "շ"], ["ch", "չ"], ["th", "թ"], ["ph", "ֆ"], ["oo", "ու"], ["ee", "ի"], ["ea", "իե"], ["ou", "ու"], ["kh", "խ"], ["ts", "ց"], ["zh", "ժ"]];
const LETTERS: Record<string, string> = {
  a: "ա", b: "բ", c: "ք", d: "դ", e: "ե", f: "ֆ", g: "գ", h: "հ", i: "ի", j: "ջ", k: "ք", l: "լ", m: "մ",
  n: "ն", o: "օ", p: "պ", q: "ք", r: "ռ", s: "ս", t: "թ", u: "ու", v: "վ", w: "վ", x: "քս", y: "ի", z: "զ",
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Latin word in Armenian letters, so an Armenian voice reads it: «VIP Realty» → «Վի Այ Փի Ռիելթի». Acronyms are spelled. */
export function hyLatin(text: string): string {
  return text.replace(/[A-Za-z]+/g, (word) => {
    if (word.length <= 4 && word === word.toUpperCase()) return [...word].map((c) => cap(LETTER_NAMES[c])).join(" ");
    let out = "", i = 0;
    const w = word.toLowerCase();
    while (i < w.length) {
      const di = DIGRAPHS.find(([k]) => w.startsWith(k, i));
      if (di) { out += di[1]; i += 2; continue; }
      out += i === 0 && w[i] === "y" ? "յ" : LETTERS[w[i]] ?? w[i];
      i++;
    }
    return word[0] === word[0].toUpperCase() ? cap(out) : out;
  });
}
