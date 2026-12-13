/** The "find your normal pitch" step opens by itself once per visit, until it's been done. */
let offered = false;

/** Whether to open the pitch step by itself now (true once, until offered again). */
export function takeCalibrationOffer(): boolean {
  if (offered) return false;
  offered = true;
  return true;
}

/** After the saved pitch is reset (e.g. in Settings), offer the step again on the next word. */
export function offerCalibrationAgain() {
  offered = false;
}
