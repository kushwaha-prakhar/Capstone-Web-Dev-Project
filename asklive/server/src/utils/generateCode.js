import Event from "../models/Event.js";

const CODE_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function createRandomCode() {
  let code = "";

  for (let index = 0; index < 6; index += 1) {
    const randomIndex = Math.floor(Math.random() * CODE_CHARACTERS.length);
    code += CODE_CHARACTERS[randomIndex];
  }

  return code;
}

export async function generateUniqueEventCode() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = createRandomCode();
    const existingEvent = await Event.exists({ code });

    if (!existingEvent) {
      return code;
    }
  }

  throw new Error("Unable to generate a unique event code");
}

