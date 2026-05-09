import { GitHub } from "arctic"

export interface GitHubData {
  login: string
  avatarUrl: string
  bio: string | null
  followers: number
  publicRepos: number
  topLanguages: Record<string, number>  // lang → total bytes across public repos
  pinnedRepos: Array<{
    name: string
    description: string | null
    stars: number
    url: string
    language: string | null
  }>
}

export const github = new GitHub(
  process.env.GITHUB_CLIENT_ID!,
  process.env.GITHUB_CLIENT_SECRET!,
  null // No redirect URI needed for server-side
)

export async function fetchGitHubData(accessToken: string): Promise<GitHubData> {
  // Fetch user profile
  const userResponse = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })
  
  if (!userResponse.ok) {
    throw new Error("Failed to fetch GitHub user data")
  }
  
  const user = await userResponse.json()
  
  // Fetch top repositories
  const reposResponse = await fetch("https://api.github.com/user/repos?sort=stars&per_page=6", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })
  
  const repos = reposResponse.ok ? await reposResponse.json() : []
  
  // Aggregate language data across repos
  const languageMap: Record<string, number> = {}
  
  for (const repo of repos) {
    if (repo.language) {
      languageMap[repo.language] = (languageMap[repo.language] || 0) + 1
    }
  }
  
  return {
    login: user.login,
    avatarUrl: user.avatar_url,
    bio: user.bio,
    followers: user.followers,
    publicRepos: user.public_repos,
    topLanguages: languageMap,
    pinnedRepos: repos.map((repo: any) => ({
      name: repo.name,
      description: repo.description,
      stars: repo.stargazers_count,
      url: repo.html_url,
      language: repo.language,
    })),
  }
}
