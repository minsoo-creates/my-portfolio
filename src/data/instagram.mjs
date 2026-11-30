export const instagramHandle = "minsoo.in.us";
export const instagramProfile = `https://www.instagram.com/${instagramHandle}/`;

export function instagramEmbedUrl(permalink) {
  if (typeof permalink !== "string") return null;

  try {
    const { protocol, hostname, pathname } = new URL(permalink);
    const post = pathname.match(/^\/(reel|p|tv)\/([A-Za-z0-9_-]+)\/?$/);
    if (protocol === "https:" && /^(www\.)?instagram\.com$/.test(hostname) && post) {
      return `https://www.instagram.com/${post[1]}/${post[2]}/embed/`;
    }
  } catch {
    return null;
  }
  return null;
}
