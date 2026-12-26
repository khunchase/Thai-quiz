const inEnglish = (text: string) => text.trim().split(/(?<=[.?!])\s+(?=[A-Z])/);
const inThai = (text: string) => text.trim().split(/\s+(?!ๆ)/);

/**
 * A Thai text cut into its sentences. Thai has only spaces, also inside a sentence, so its English tells: with as many
 * English sentences as stretches of Thai, each space ends one. Otherwise it can't be told and the text stays whole.
 */
export function splitSentences(thai: string, english: string): string[] {
  // What someone says is counted apart from the "he answered" around it.
  const said = thai.match(/^(.*")([^"]+)(".*)$/s);
  const saidEnglish = english.match(/"([^"]+)"/);
  if (said && saidEnglish) {
    const parts = splitSentences(said[2], saidEnglish[1]);
    parts[0] = said[1] + parts[0];
    parts[parts.length - 1] += said[3];
    return parts;
  }
  const parts = inThai(thai);
  return parts.length === inEnglish(english).length ? parts : [thai];
}
