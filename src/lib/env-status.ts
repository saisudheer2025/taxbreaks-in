export function isReminderEmailConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.RESEND_API_KEY &&
      process.env.RESEND_FROM_EMAIL &&
      process.env.REMINDER_TOKEN_SECRET
  );
}

export function isGitHubTriageConfigured(): boolean {
  return Boolean(process.env.GITHUB_REPO && process.env.GITHUB_TOKEN);
}

export function getPublicGitHubRepo(): string | null {
  const repo =
    process.env.NEXT_PUBLIC_GITHUB_REPO?.trim() ||
    process.env.GITHUB_REPO?.trim();
  return repo || null;
}
