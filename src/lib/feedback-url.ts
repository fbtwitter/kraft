export function buildFeedbackUrl(
  title: string,
  slug: string,
  site: URL | undefined,
  repo = "fbtwitter/kraft",
) {
  const experimentUrl = new URL(`/experiments/${slug}`, site).href;
  return `https://github.com/${repo}/issues/new?title=${encodeURIComponent(`Feedback: ${title}`)}&body=${encodeURIComponent(`**Experiment:** [${title}](${experimentUrl})\n\n**My feedback:**\n`)}`;
}
