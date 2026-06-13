const STORAGE_KEY = 'inkwell_posts_v1';

let posts = [];
let currentPost = null;

function loadPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) posts = JSON.parse(raw);
  } catch (e) { posts = []; }
  if (!posts.length) seedPosts();
}

function savePosts() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(posts)); } catch (e) {}
}

function seedPosts() {
  posts = [
    {
      id: 'seed1',
      author: 'Ananya Krishnan',
      title: 'On the quiet power of walking without a destination',
      tag: 'Essay',
      body: 'There is something almost subversive about walking without knowing where you will end up. In a world optimised for efficiency, choosing to wander feels like a small act of resistance.\n\nI started doing it last monsoon, when the city was half-drowned and every usual route had turned unreliable. I walked through lanes I had never noticed, past a tailor shop that smelled of fresh cotton and machine oil, past a tiny temple where marigolds spilled over the steps.\n\nWe spend so much energy navigating toward outcomes. Walking without a destination reminds us that the act of moving itself has worth, independent of arrival.',
      date: Date.now() - 86400000 * 3,
      likes: 14,
      likedBy: [],
      comments: [
        { id: 'c1', author: 'Ravi M', text: "This really resonated — I've started doing the same thing in evenings. There's a certain freedom in having no map.", date: Date.now() - 86400000 * 2 }
      ]
    },
    {
      id: 'seed2',
      author: 'Deepak Sundaram',
      title: "Why I think we've been reading science fiction wrong",
      tag: 'Culture',
      body: 'Science fiction is not prophecy. It is diagnosis. The genre has never been primarily concerned with predicting the future; it has been concerned with understanding the anxieties of the present by projecting them outward into hypothetical worlds.\n\nWhen we read 1984 and ask "was Orwell right?", we are already asking the wrong question. The question is not whether telescreens came to pass in exactly that form. The question is whether the underlying dynamic — surveillance as a tool of power, language as a tool of control — is something we recognise in our own time.\n\nEvery great science fiction novel is essentially a letter from the author\'s present tense.',
      date: Date.now() - 86400000 * 7,
      likes: 23,
      likedBy: [],
      comments: []
    }
  ];
  savePosts();
}

function getInitials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 7) return `${d} days ago`;
  if (d < 30) return `${Math.floor(d / 7)} weeks ago`;
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function showPage(name, postId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  if (name === 'feed') renderFeed();
  if (name === 'article' && postId) renderArticle(postId);
  if (name === 'write') clearWriteForm();
  window.scrollTo(0, 0);
}

function renderFeed() {
  const container = document.getElementById('posts-container');
  if (!posts.length) {
    container.innerHTML = `<div class="empty-state"><i class="ti ti-notebook" aria-hidden="true"></i><p>No posts yet — be the first to write!</p></div>`;
    return;
  }
  const sorted = [...posts].sort((a, b) => b.date - a.date);
  container.innerHTML = `<div class="posts-grid">${sorted.map(postCardHTML).join('')}</div>`;
}

function postCardHTML(post) {
  const isLiked = post.likedBy.includes(getSessionId());
  return `<div class="post-card" onclick="showPage('article','${post.id}')">
    <div class="post-meta">
      <div class="avatar">${getInitials(post.author)}</div>
      <span class="post-author">${esc(post.author)}</span>
      <span class="post-date">${timeAgo(post.date)}</span>
    </div>
    <div class="post-title">${esc(post.title)}</div>
    <div class="post-excerpt">${esc(post.body.replace(/\n+/g, ' '))}</div>
    <div class="post-footer">
      <span class="post-tag">${esc(post.tag)}</span>
      <button class="like-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike(event,'${post.id}')">
        <i class="ti ti-heart${isLiked ? '-filled' : ''}" aria-hidden="true"></i>${post.likes}
      </button>
      <span class="comment-count"><i class="ti ti-message" aria-hidden="true"></i>${post.comments.length}</span>
    </div>
  </div>`;
}

function renderArticle(postId) {
  const post = posts.find(p => p.id === postId);
  if (!post) { showPage('feed'); return; }
  currentPost = postId;
  const isLiked = post.likedBy.includes(getSessionId());
  const bodyHTML = post.body.split('\n').filter(l => l.trim()).map(l => `<p>${esc(l)}</p>`).join('');
  const commentsHTML = post.comments.length
    ? post.comments.map(c => `
      <div class="comment">
        <div class="avatar" style="width:34px;height:34px;font-size:13px">${getInitials(c.author || 'An')}</div>
        <div class="comment-body">
          <div class="comment-author">${esc(c.author || 'Anonymous')}</div>
          <div class="comment-date">${timeAgo(c.date)}</div>
          <div class="comment-text">${esc(c.text)}</div>
        </div>
      </div>`).join('')
    : `<div class="empty-state" style="padding:1.5rem 0"><i class="ti ti-message-off" aria-hidden="true"></i><p>No comments yet — start the conversation.</p></div>`;

  document.getElementById('article-content').innerHTML = `
    <div class="article-header">
      <div class="article-tag">${esc(post.tag)}</div>
      <h1 class="article-title">${esc(post.title)}</h1>
      <div class="article-byline">
        <div class="avatar">${getInitials(post.author)}</div>
        <span>${esc(post.author)}</span>
        <span>·</span>
        <span>${timeAgo(post.date)}</span>
      </div>
    </div>
    <div class="article-body">${bodyHTML}</div>
    <div class="article-actions">
      <button class="like-big ${isLiked ? 'liked' : ''}" onclick="toggleLike(event,'${post.id}')">
        <i class="ti ti-heart${isLiked ? '-filled' : ''}" aria-hidden="true"></i>
        ${post.likes} ${post.likes === 1 ? 'like' : 'likes'}
      </button>
      <span class="comment-count" style="font-size:14px"><i class="ti ti-message" aria-hidden="true"></i> ${post.comments.length} comments</span>
    </div>
    <div class="comments-section">
      <h3>Comments</h3>
      <div id="comments-list">${commentsHTML}</div>
      <div class="comment-form">
        <h4>Add a comment</h4>
        <input type="text" id="c-name" placeholder="Your name" maxlength="60" />
        <textarea id="c-text" placeholder="Share your thoughts..." maxlength="600"></textarea>
        <button class="btn btn-primary btn-sm" onclick="addComment('${post.id}')">Post comment</button>
      </div>
    </div>`;
}

function toggleLike(e, postId) {
  e.stopPropagation();
  const post = posts.find(p => p.id === postId);
  if (!post) return;
  const sid = getSessionId();
  if (post.likedBy.includes(sid)) {
    post.likedBy = post.likedBy.filter(x => x !== sid);
    post.likes = Math.max(0, post.likes - 1);
    toast('Like removed');
  } else {
    post.likedBy.push(sid);
    post.likes++;
    toast('Liked!');
  }
  savePosts();
  if (currentPost === postId) renderArticle(postId);
  else renderFeed();
}

function addComment(postId) {
  const name = document.getElementById('c-name').value.trim();
  const text = document.getElementById('c-text').value.trim();
  if (!name) { toast('Please enter your name'); return; }
  if (!text) { toast('Please write a comment'); return; }
  const post = posts.find(p => p.id === postId);
  if (!post) return;
  post.comments.push({ id: 'c' + Date.now(), author: name, text, date: Date.now() });
  savePosts();
  renderArticle(postId);
  toast('Comment posted!');
}

function publishPost() {
  const author = document.getElementById('w-name').value.trim();
  const title = document.getElementById('w-title').value.trim();
  const tag = document.getElementById('w-tag').value;
  const body = document.getElementById('w-body').value.trim();
  if (!author) { toast('Please enter your name'); return; }
  if (!title) { toast('Please add a title'); return; }
  if (body.length < 30) { toast('Write at least a paragraph!'); return; }
  const post = { id: 'p' + Date.now(), author, title, tag, body, date: Date.now(), likes: 0, likedBy: [], comments: [] };
  posts.unshift(post);
  savePosts();
  clearWriteForm();
  showPage('article', post.id);
  toast('Post published!');
}

function clearWriteForm() {
  ['w-name', 'w-title', 'w-body'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
}

function getSessionId() {
  let sid = localStorage.getItem('inkwell_sid');
  if (!sid) { sid = 'u' + Math.random().toString(36).slice(2); localStorage.setItem('inkwell_sid', sid); }
  return sid;
}

function esc(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2200);
}

loadPosts();
renderFeed();
