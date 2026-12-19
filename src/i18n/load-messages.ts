type Messages = Record<string, Record<string, string>>;

/**
 * Loads the base messages plus those of the enabled features
 * (feature-messages/<feature>/<locale>.json), merged per namespace.
 * The flags are compared in place so disabled files are not bundled. They live
 * outside messages/ because `messages/${locale}.json` bundles its subfolders.
 */
export async function loadMessages(locale: string): Promise<Messages> {
  const parts: { default: Messages }[] = [
    await import(`../../messages/${locale}.json`),
  ];
  if (process.env.FEATURE_NEWS === "true") {
    parts.push(await import(`../../feature-messages/news/${locale}.json`));
  }
  if (process.env.FEATURE_SUGGEST === "true") {
    parts.push(await import(`../../feature-messages/suggest/${locale}.json`));
  }
  if (process.env.FEATURE_CONTACT === "true") {
    parts.push(await import(`../../feature-messages/contact/${locale}.json`));
  }

  const messages: Messages = {};
  for (const part of parts) {
    for (const [namespace, entries] of Object.entries(part.default)) {
      messages[namespace] = { ...messages[namespace], ...entries };
    }
  }
  return messages;
}
