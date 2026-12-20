const URL_RE = /https?:\/\/\S+/gi;
const MENTION_RE = /@\w+/g;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;

const JOKE_RE =
  /(卧槽|哈哈+|呵呵|笑死|绷不住|离谱|🤣|😂|😅|lol\b|lmao\b|omg\b|怎么做到|好多[~～!！]*$)/i;
const GREETING_RE =
  /^(hi|hello|hey|thanks|thank you|good morning|大家好|早上好|晚安|恭喜|生日快乐)\b/i;
const SUBSTANCE_RE =
  /(%|\$[A-Za-z]{1,6}\b|亿|万|million|billion|percent|估值|融资|出货|产能|订单|协议|激光|基板|晶圆|封装|光模块|供应链|发布|推出|宣布|目标|预计|launch|deal|agreement|demand|revenue)/i;
const SOCIAL_RE = /(followers|most followed|关注者|粉丝)/i;

export function normalizePostText(text: string): string {
  return text
    .replace(URL_RE, " ")
    .replace(MENTION_RE, " ")
    .replace(EMOJI_RE, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isSubstantivePost(text: string): boolean {
  const normalized = normalizePostText(text);
  if (!normalized) return false;
  if (GREETING_RE.test(normalized)) return false;
  if (SOCIAL_RE.test(normalized) && !/(芯片|半导体|激光|供应链|估值|融资|chip|gpu|robot)/i.test(normalized)) {
    return false;
  }

  const hasNumber = /\d/.test(normalized);
  const hasSubstance = SUBSTANCE_RE.test(normalized) || (hasNumber && normalized.length >= 80);
  const sentences = normalized.split(/(?<=[。！？.!?])\s+/).filter(Boolean);

  if (JOKE_RE.test(normalized) && !(hasNumber && SUBSTANCE_RE.test(normalized) && normalized.length >= 80)) {
    return false;
  }
  if (normalized.length < 36 && !hasSubstance) return false;
  if (sentences.length <= 1 && normalized.length < 70 && !hasSubstance) return false;
  if (!hasSubstance && normalized.length < 110) return false;

  return true;
}

export function usefulPoints(text: string, summary: string): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[。！？.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  const summaryKey = summary.replace(/…$/, "").slice(0, 40);
  return sentences
    .filter((sentence) => !sentence.startsWith(summaryKey) && sentence !== summary)
    .filter((sentence) => isSubstantivePost(sentence) || SUBSTANCE_RE.test(sentence))
    .slice(0, 4);
}
