// The "What's new" button: shows the latest changes and who made them, straight from GitHub.
const REPO = 'NEKO-21-dev/neko.gamedevs';
const newsButton = document.getElementById('news-button');
const news = document.getElementById('news');

function timeAgo(date) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(date)) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return minutes + ' min ago';
  if (minutes < 60 * 24) return Math.round(minutes / 60) + ' h ago';
  return new Date(date).toLocaleDateString();
}

function line(text, className) {
  const p = document.createElement('p');
  p.textContent = text;
  if (className) p.className = className;
  return p;
}

async function showNews() {
  news.replaceChildren(line('Loading...'));
  try {
    const answer = await fetch(`https://api.github.com/repos/${REPO}/commits?per_page=8`, { cache: 'no-cache' });
    if (!answer.ok) throw new Error(answer.status);
    const commits = await answer.json();
    news.replaceChildren(...commits.flatMap(({ author, commit }) => [
      line(commit.message.split('\n')[0]),
      line(`${author?.login || commit.author.name}, ${timeAgo(commit.committer.date)}`, 'who'),
    ]));
  } catch {
    news.replaceChildren(line('Could not load the changes. Please try again in a while.'));
  }
}

newsButton.addEventListener('click', () => {
  news.hidden = !news.hidden;
  newsButton.setAttribute('aria-expanded', String(!news.hidden));
  newsButton.textContent = news.hidden ? "What's new" : 'Close';
  if (!news.hidden) showNews();
  newsButton.blur(); // give the keyboard back to the game
});
