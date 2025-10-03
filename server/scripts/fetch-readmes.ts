import { Octokit } from "octokit";

async function getUrls(...packageNames: string[]) {
  const baseUrl = "https://registry.npmjs.org";

  const urls = packageNames.map(async (packageName) => {
    try {
      const response = await fetch(`${baseUrl}/${packageName}`, {
        method: "GET",
      });

      const data = await response.json();
      const repositoryUrl = data.repository.url;
      if (!repositoryUrl) return "";

      return repositoryUrl.replace(/git\+|\.git$/g, "");
    } catch (error: unknown) {
      console.error(error);
      return null;
    }
  });

  return Promise.all(urls);
}

async function fetchReadmes(...packageNames: string[]) {
  const urls = await getUrls(...packageNames);

  const octokit = new Octokit({
    auth: process.env.GITHUB_TOKEN,
  });

  return Promise.all(
    urls.map(async (url: string) => {
      const [owner, repo] = url.split("/").slice(-2);

      const results = await octokit.request(
        `GET /repos/${owner}/${repo}/readme`,
        {
          owner: "OWNER",
          repo: "REPO",
          headers: {
            "X-GitHub-Api-Version": "2022-11-28",
          },
        }
      );

      const content = results.data.content;

      if (!content) throw new Error("No Readme Found for " + url);
      return Buffer.from(content, "base64").toString();
    })
  );
}

export default fetchReadmes;
