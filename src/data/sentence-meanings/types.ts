/**
 * What words mean in one sentence, where that isn't the meaning their card shows: ให้ is "to give" on its card, but often
 * "to have (someone do)" in a sentence. Shown in "Word by word". `fixes` are split by " | ", each `Thai=meaning here`:
 * `ให้=…` for every ให้, `ให้#2=…` for the second, `ก็+ได้=…` for neighbours that are one word or phrase here.
 * `literally` is given only when the words still don't add up to the English.
 */
export type SentenceMeaning = [thai: string, fixes: string, literally?: string];
