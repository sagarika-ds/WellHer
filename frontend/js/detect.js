// detect.js: ask the local model which symptoms a sentence mentions; fall back to keywords.
import { api } from "./api.js";

export async function detect(text, keywords) {
  try {
    const res = await api("/chat/symptoms", { method: "POST", body: { text } });
    return res.source === "model" ? res.symptoms : keywords;
  } catch {
    return keywords;
  }
}
