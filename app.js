const { useEffect, useMemo, useState, useRef } = React;

const LS_LIKES = 'ig_likes_v1';
const LS_BOOKMARKS = 'ig_bookmarks_v1';

function Header({ isDark, onToggleTheme, query, onChangeQuery, route }) {
  return (
    <header className="ig-header">
      <div className="ig-header-inner">
        <div className="brand">Instagram</div>
        <div className="header-actions">
          <div className="icon-btn" title="Home">🏠</div>
          <div className="icon-btn" title="Search">🔎</div>
          <div className="icon-btn" title="Messages">✉️</div>
          <div className="theme-toggle" onClick={onToggleTheme} title="테마 전환">
            {isDark ? '🌙 다크' : '☀️ 라이트'}
          </div>
        </div>
      </div>
      <div className="top-search">
        <input
          className="search-input"
          placeholder="검색: 사용자, 캡션, #태그"
          value={query}
          onChange={(e) => onChangeQuery(e.target.value)}
        />
        <nav className="nav-tabs">
          <a href="#/" className={(!route || route === '#/' || route === '#') ? 'active' : ''}>홈</a>
          <a href="#/bookmarks" className={route === '#/bookmarks' ? 'active' : ''}>북마크</a>
        </nav>
      </div>
    </header>
  );
}

function Stories({ users }) {
  return (
    <div className="stories">
      {users.map((u, idx) => (
        <div className="story" key={idx}>
          <img className="avatar" src={u.avatar} alt={u.name} />
          <div className="name">{u.name}</div>
        </div>
      ))}
    </div>
  );
}

function FeedCard({ post, initiallyLiked, initiallyBookmarked, onToggleLike, onToggleBookmark }) {
  const [liked, setLiked] = useState(!!initiallyLiked);
  const [bookmarked, setBookmarked] = useState(!!initiallyBookmarked);
  const [likes, setLikes] = useState(post.likes + (initiallyLiked ? 1 : 0));
  const [comments, setComments] = useState(post.comments || []);
  const [newComment, setNewComment] = useState('');
  const [showAll, setShowAll] = useState(false);

  const toggleLike = () => {
    setLiked((prev) => {
      const next = !prev;
      setLikes((n) => (next ? n + 1 : Math.max(0, n - 1)));
      onToggleLike(post.id, next);
      return next;
    });
  };

  const toggleBookmark = () => {
    setBookmarked((prev) => {
      const next = !prev;
      onToggleBookmark(post.id, next);
      return next;
    });
  };

  return (
    <article className="card">
      <div className="card-header">
        <img className="avatar" src={post.user.avatar} alt={post.user.name} />
        <div>
          <div className="username">{post.user.name}</div>
          <div className="sub">{post.location}</div>
        </div>
      </div>
      <div className="media">
        <img src={post.image} alt={post.caption} />
      </div>
      <div className="card-actions">
        <div className="left-actions">
          <span className={"action" + (liked ? " liked" : "")} onClick={toggleLike}>❤</span>
          <span className="action">💬</span>
          <span className="action">✈️</span>
        </div>
        <div className="right-actions">
          <span className={"action" + (bookmarked ? " liked" : "")} title={bookmarked ? '북마크 해제' : '북마크'} onClick={toggleBookmark}>🔖</span>
        </div>
      </div>
      <div className="likes">좋아요 {likes.toLocaleString()}개</div>
      <Caption username={post.user.name} text={post.caption} />
      {comments.length > 0 && (
        <div className="comments">
          {(showAll ? comments : comments.slice(0, 2)).map((c, idx) => (
            <div className="comment" key={idx}>
              <span className="name">{c.user}</span>
              <span className="text">{c.text}</span>
            </div>
          ))}
        </div>
      )}
      {comments.length > 2 && (
        <div className="more" onClick={() => setShowAll((s) => !s)}>
          {showAll ? '댓글 접기' : `댓글 더보기 (${comments.length - 2}개)`}
        </div>
      )}
      <div className="time">{post.time}</div>
      <div className="comment-input">
        <input
          placeholder="댓글 달기..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (!newComment.trim()) return;
              setComments((list) => [...list, { user: 'you', text: newComment.trim() }]);
              setNewComment('');
            }
          }}
        />
        <button
          onClick={() => {
            if (!newComment.trim()) return;
            setComments((list) => [...list, { user: 'you', text: newComment.trim() }]);
            setNewComment('');
          }}
        >게시</button>
      </div>
    </article>
  );
}

function Caption({ username, text }) {
  const parts = useMemo(() => {
    const regex = /(#[A-Za-z가-힣0-9_]+)/g;
    const arr = [];
    let lastIndex = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      if (m.index > lastIndex) arr.push({ t: text.slice(lastIndex, m.index), tag: false });
      arr.push({ t: m[1], tag: true });
      lastIndex = m.index + m[1].length;
    }
    if (lastIndex < text.length) arr.push({ t: text.slice(lastIndex), tag: false });
    return arr;
  }, [text]);
  return (
    <div className="caption">
      <a className="username" href={`#/profile/${username}`}>{username}</a>{' '}
      {parts.map((p, i) => p.tag ? (
        <a key={i} href={`#/tag/${encodeURIComponent(p.t.slice(1))}`}>{p.t}</a>
      ) : (<span key={i}>{p.t}</span>))}
    </div>
  );
}

function Feed({ posts, likesSet, bookmarksSet, onToggleLike, onToggleBookmark }) {
  return (
    <div className="feed">
      {posts.map((p) => (
        <FeedCard
          key={p.id}
          post={p}
          initiallyLiked={likesSet.has(p.id)}
          initiallyBookmarked={bookmarksSet.has(p.id)}
          onToggleLike={onToggleLike}
          onToggleBookmark={onToggleBookmark}
        />
      ))}
    </div>
  );
}

function ProfileGrid({ posts }) {
  return (
    <div className="grid">
      {posts.map((p) => (
        <a key={p.id} className="grid-item" href={`#`} title={p.caption}>
          <img src={p.image} alt={p.caption} />
        </a>
      ))}
    </div>
  );
}

function TagHeader({ tag, count }) {
  return (
    <div className="tag-header">
      <div className="tag">#{tag}</div>
      <div className="meta">게시물 {count.toLocaleString()}개</div>
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="suggestion">
        <div style={{ fontWeight: 600, marginBottom: 8 }}>회원님을 위한 추천</div>
        <div style={{ fontSize: 13, color: '#777' }}>샘플 사이드바 영역</div>
      </div>
    </aside>
  );
}

function App() {
  const [isDark, setIsDark] = useState(() => (
    localStorage.getItem('theme') === 'dark' ||
    (localStorage.getItem('theme') === null && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  ));
  const [users, setUsers] = useState([]);
  const [allPosts, setAllPosts] = useState([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const pageSize = 6;

  const [likesSet, setLikesSet] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(LS_LIKES) || '[]')); } catch { return new Set(); }
  });
  const [bookmarksSet, setBookmarksSet] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(LS_BOOKMARKS) || '[]')); } catch { return new Set(); }
  });

  const saveLikes = (set) => localStorage.setItem(LS_LIKES, JSON.stringify([...set]));
  const saveBookmarks = (set) => localStorage.setItem(LS_BOOKMARKS, JSON.stringify([...set]));

  useEffect(() => {
    document.body.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch('./data/posts.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('failed');
        const data = await res.json();
        if (cancelled) return;
        setUsers(data.users || []);
        setAllPosts(expandForInfinite(data.posts || []));
      } catch (e) {
        // 폴백: 로컬 생성 데이터
        const fallbackUsers = [
          { name: 'alex', avatar: './images/man.png' },
          { name: 'bella', avatar: './images/woman.png' },
          { name: 'chris', avatar: './images/man.png' },
          { name: 'diana', avatar: './images/woman.png' },
          { name: 'eric', avatar: './images/man.png' },
          { name: 'fiona', avatar: './images/woman.png' },
          { name: 'george', avatar: './images/man.png' },
          { name: 'hanna', avatar: './images/woman.png' },
        ];
        const images = [
          './images/img01.png','./images/img02.jpg','./images/img03.jpg','./images/img04.png','./images/img05.jpg','./images/img06.jpg','./images/img07.jpg','./images/img08.jpg','./images/img09.jpg','./images/img10.jpg'
        ];
        const fallbackPosts = images.map((src, i) => ({
          id: i + 1,
          user: fallbackUsers[i % fallbackUsers.length],
          image: src,
          caption: '인스타그램 클론 샘플 캡션입니다. #react #instagram',
          likes: Math.floor(Math.random() * 900) + 100,
          time: `${Math.floor(Math.random() * 10) + 1}시간 전`,
          location: 'Seoul, Korea',
          comments: [
            { user: 'alex', text: '좋네요!' },
            { user: 'bella', text: '멋져요 😊' },
            { user: 'chris', text: '와우!' },
          ],
        }));
        if (!cancelled) {
          setUsers(fallbackUsers);
          setAllPosts(expandForInfinite(fallbackPosts));
        }
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // 해시 라우팅: '', '#/profile/:name', '#/tag/:tag', '#/bookmarks'
  const [route, setRoute] = useState(() => window.location.hash || '');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash || '');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const filteredByRoute = useMemo(() => {
    if (!route || route === '#/' || route === '#') return allPosts;
    if (route.startsWith('#/profile/')) {
      const name = decodeURIComponent(route.replace('#/profile/', ''));
      return allPosts.filter((p) => p.user?.name?.toLowerCase() === name.toLowerCase());
    }
    if (route.startsWith('#/tag/')) {
      const tag = decodeURIComponent(route.replace('#/tag/', ''));
      const tagLower = `#${tag}`.toLowerCase();
      return allPosts.filter((p) => (p.caption || '').toLowerCase().includes(tagLower));
    }
    if (route === '#/bookmarks') {
      return allPosts.filter((p) => bookmarksSet.has(p.id));
    }
    return allPosts;
  }, [route, allPosts, bookmarksSet]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return filteredByRoute;
    return filteredByRoute.filter((p) => {
      const uname = p.user?.name?.toLowerCase() || '';
      const cap = (p.caption || '').toLowerCase();
      return uname.includes(q) || cap.includes(q);
    });
  }, [filteredByRoute, query]);

  const visiblePosts = useMemo(() => filteredPosts.slice(0, visibleCount), [filteredPosts, visibleCount]);

  // IntersectionObserver 기반 무한 스크롤
  const sentinelRef = useRef(null);
  useEffect(() => {
    if (!sentinelRef.current) return;
    const el = sentinelRef.current;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          setVisibleCount((n) => Math.min(filteredPosts.length, n + pageSize));
        }
      }
    }, { rootMargin: '200px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [filteredPosts.length]);

  useEffect(() => {
    // 라우트 변경 시 상단으로 올리고 초깃값으로 페이지 리셋
    window.scrollTo(0, 0);
    setVisibleCount(pageSize);
  }, [route]);

  function onToggleLike(id, next) {
    setLikesSet((prev) => {
      const copy = new Set(prev);
      if (next) copy.add(id); else copy.delete(id);
      saveLikes(copy);
      return copy;
    });
  }
  function onToggleBookmark(id, next) {
    setBookmarksSet((prev) => {
      const copy = new Set(prev);
      if (next) copy.add(id); else copy.delete(id);
      saveBookmarks(copy);
      return copy;
    });
  }

  function expandForInfinite(base) {
    // 데이터가 적어도 스크롤 체감이 되도록 5배 확장(아이디는 고유화)
    if (!Array.isArray(base) || base.length === 0) return [];
    const out = [];
    let idSeq = 1;
    for (let k = 0; k < 5; k++) {
      for (const p of base) {
        out.push({ ...p, id: idSeq++ });
      }
    }
    return out;
  }

  const isProfile = route.startsWith('#/profile/');
  const isTag = route.startsWith('#/tag/');
  const tagName = isTag ? decodeURIComponent(route.replace('#/tag/', '')) : '';

  return (
    <div className="app">
      <div className="app-inner">
        <Header
          isDark={isDark}
          onToggleTheme={() => setIsDark((v) => !v)}
          query={query}
          onChangeQuery={setQuery}
          route={route}
        />
        <main className="content">
          <div>
            {isTag && <TagHeader tag={tagName} count={filteredPosts.length} />}
            <Stories users={users} />
            {!isProfile ? (
              <>
                <Feed
                  posts={visiblePosts}
                  likesSet={likesSet}
                  bookmarksSet={bookmarksSet}
                  onToggleLike={onToggleLike}
                  onToggleBookmark={onToggleBookmark}
                />
                <div ref={sentinelRef} />
              </>
            ) : (
              <>
                <ProfileGrid posts={filteredPosts} />
              </>
            )}
          </div>
          <Sidebar />
        </main>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);


