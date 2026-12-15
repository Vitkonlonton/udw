import { useMemo, useState } from 'react'
import './App.css'

const initialPosts = [
  {
    id: 1, category: 'Đời sống', categoryColor: 'coral', author: 'An Nhiên', initials: 'AN', time: '12 phút trước',
    title: 'Một thành phố dễ sống bắt đầu từ những con đường nhỏ',
    body: 'Sáng nay mình đi bộ qua con hẻm cũ, thấy tiệm bánh vừa mở cửa và cô bán hoa đang tưới mấy chậu cúc. Có lẽ đôi khi điều làm ta yêu một nơi lại chẳng phải thứ gì lớn lao.',
    image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85', imageAlt: 'Con phố yên bình dưới ánh nắng sớm', read: '4 phút đọc', likes: 128, comments: 18, avatar: 'avatar-one',
  },
  {
    id: 2, category: 'Công nghệ', categoryColor: 'blue', author: 'Minh Khoa', initials: 'MK', time: '38 phút trước',
    title: 'Trồng cây trong căn hộ nhỏ: bắt đầu với một chậu thôi',
    body: 'Không cần biến ban công thành khu vườn ngay ngày đầu. Một chậu húng quế cạnh cửa sổ cũng đủ làm căn bếp thơm hơn và cho bạn một lý do để chậm lại mỗi sáng.',
    image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1200&q=85', imageAlt: 'Những chậu cây xanh trong nhà', read: '3 phút đọc', likes: 86, comments: 9, avatar: 'avatar-two',
  },
  {
    id: 3, category: 'Văn hóa', categoryColor: 'purple', author: 'Hạ Vy', initials: 'HV', time: '1 giờ trước',
    title: 'Cuối tuần này, thử dành một giờ không có màn hình',
    body: 'Pha một ấm trà, chọn cuốn sách đã nằm trên bàn lâu ngày, hoặc đơn giản là ngồi nhìn phố qua khung cửa. Một khoảng nghỉ nhỏ đôi khi giúp ta nghe rõ mình hơn.',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=85', imageAlt: 'Một cuốn sách mở bên tách trà', read: '5 phút đọc', likes: 204, comments: 31, avatar: 'avatar-three',
  },
  {
    id: 4, category: 'Khám phá', categoryColor: 'green', author: 'Bảo Trâm', initials: 'BT', time: '2 giờ trước',
    title: 'Đi chợ sớm và những câu chuyện bắt đầu từ một bó rau',
    body: 'Chợ sáng có nhịp điệu riêng: tiếng cân hàng, tiếng chào nhau quen thuộc, mùi rau thơm còn đẫm sương. Một nơi bình thường nhưng luôn đầy những câu chuyện đáng nghe.',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85', imageAlt: 'Sạp rau củ đầy màu sắc ở khu chợ', read: '4 phút đọc', likes: 57, comments: 6, avatar: 'avatar-four',
  },
]

const topics = [
  { name: 'Tất cả bài viết', icon: '✳', count: '24' },
  { name: 'Đời sống', icon: '⌂', count: '08' },
  { name: 'Công nghệ', icon: '⌘', count: '06' },
  { name: 'Văn hóa', icon: '◉', count: '05' },
  { name: 'Khám phá', icon: '↗', count: '05' },
]

function Icon({ name, size = 19 }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></>,
    bookmark: <path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-4-6 4z"/>,
    heart: <path d="M20.8 8.8c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z"/>,
    chat: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.7 8.7 0 0 1-4-.9L3 20l1.5-4A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 2.9 8 7Z"/></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function App() {
  const [posts, setPosts] = useState(initialPosts)
  const [activeTopic, setActiveTopic] = useState('Tất cả bài viết')
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState([])
  const [liked, setLiked] = useState([])
  const [showSaved, setShowSaved] = useState(false)
  const filteredPosts = useMemo(() => posts.filter((post) => {
    const topicMatch = showSaved ? saved.includes(post.id) : activeTopic === 'Tất cả bài viết' || post.category === activeTopic
    const queryMatch = `${post.title} ${post.body} ${post.author}`.toLowerCase().includes(query.toLowerCase())
    return topicMatch && queryMatch
  }), [posts, activeTopic, query, saved, showSaved])

  const toggleSaved = (id) => setSaved((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id])
  const toggleLiked = (id) => setLiked((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id])
  const currentTitle = showSaved ? 'Bài viết đã lưu' : activeTopic === 'Tất cả bài viết' ? 'Dòng chảy hôm nay' : activeTopic

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={() => { setShowSaved(false); setActiveTopic('Tất cả bài viết') }} aria-label="Mạch - trang chủ">
          <span className="brand-mark">m</span><span>mạch<span className="brand-period">.</span></span>
        </a>
        <div className="search-box"><Icon name="search"/><input aria-label="Tìm bài viết" placeholder="Tìm một điều bạn muốn đọc..." value={query} onChange={(event) => setQuery(event.target.value)}/><kbd>⌘ K</kbd></div>
        <div className="top-actions"><button className="write-button" onClick={() => document.querySelector('#feed')?.scrollIntoView({ behavior: 'smooth' })}>Khám phá <Icon name="arrow" size={16}/></button><button className="profile-button" aria-label="Hồ sơ của bạn">L</button></div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <div className="side-label">GÓC ĐỌC CỦA BẠN</div>
          <nav className="topic-nav" aria-label="Chủ đề">
            {topics.map((topic) => <button key={topic.name} className={`topic-link ${!showSaved && activeTopic === topic.name ? 'active' : ''}`} onClick={() => { setActiveTopic(topic.name); setShowSaved(false) }}><span className="topic-icon">{topic.icon}</span><span>{topic.name}</span><span className="topic-count">{topic.count}</span></button>)}
          </nav>
          <button className={`saved-link ${showSaved ? 'active' : ''}`} onClick={() => setShowSaved(true)}><Icon name="bookmark" size={17}/><span>Đã lưu</span><span className="topic-count">{String(saved.length).padStart(2, '0')}</span></button>
          <div className="sidebar-note"><span className="note-spark">✳</span><p>Đọc chậm một chút.<br/>Giữ lại điều đáng nhớ.</p><span className="note-sign">— Mạch</span></div>
          <div className="side-footer">Về Mạch <span>·</span> Góp ý</div>
        </aside>

        <main className="main-content" id="feed">
          <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> THỨ HAI, 15 THÁNG 12</div><h1>{currentTitle}<span className="title-dot">.</span></h1><p className="page-subtitle">Những mẩu chuyện nhỏ, nối thành một ngày nhiều ý nghĩa.</p></div><div className="weather-chip"><span>☀</span><div><b>29°</b><small>TP. Hồ Chí Minh</small></div></div></section>

          <section className="featured-card"><img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1500&q=90" alt="Nắng sớm trên con đường ven hồ"/><div className="featured-shade"/><div className="featured-content"><span className="featured-tag">✦ &nbsp;GỢI Ý HÔM NAY</span><h2>Đôi khi, một ngày tốt đẹp<br/>chỉ cần bắt đầu thật chậm.</h2><p>5 ý tưởng nhỏ để buổi sáng của bạn dịu dàng hơn.</p><button onClick={() => document.querySelector('#post-3')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Đọc câu chuyện <span>↗</span></button></div><div className="featured-index">01 <span>/</span> 04</div></section>

          <div className="feed-heading"><div><span className="section-kicker">GẦN ĐÂY</span><h2>{showSaved ? 'Những điều bạn muốn giữ lại' : 'Mới trên Mạch'} <span>({filteredPosts.length})</span></h2></div><button className="sort-button">Mới nhất <span>⌄</span></button></div>

          <section className="post-list" aria-label="Danh sách bài viết">
            {filteredPosts.map((post, index) => <article className={`post-card ${index === 0 && !showSaved ? 'lead-post' : ''}`} id={`post-${post.id}`} key={post.id}>
              <div className="post-top"><div className={`avatar ${post.avatar}`}>{post.initials}</div><div className="author-meta"><div><strong>{post.author}</strong><span className={`category-pill ${post.categoryColor}`}>{post.category}</span></div><small>{post.time} <span>·</span> {post.read}</small></div><button className={`icon-button save-button ${saved.includes(post.id) ? 'is-saved' : ''}`} onClick={() => toggleSaved(post.id)} aria-label={saved.includes(post.id) ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}><Icon name="bookmark"/></button></div>
              <div className="post-body"><div className="post-copy"><h3>{post.title}</h3><p>{post.body}</p><div className="post-actions"><button className={`action-button ${liked.includes(post.id) ? 'is-liked' : ''}`} onClick={() => toggleLiked(post.id)}><Icon name="heart" size={17}/><span>{post.likes + (liked.includes(post.id) ? 1 : 0)}</span></button><button className="action-button"><Icon name="chat" size={17}/><span>{post.comments}</span></button><button className="read-more">Đọc tiếp <span>↗</span></button></div></div><img className="post-image" src={post.image} alt={post.imageAlt} loading="lazy"/></div>
            </article>)}
            {filteredPosts.length === 0 && <div className="empty-state"><span>◌</span><h3>Chưa có câu chuyện ở đây</h3><p>Thử chọn chủ đề khác hoặc tìm kiếm bằng từ khóa khác nhé.</p><button onClick={() => { setQuery(''); setShowSaved(false); setActiveTopic('Tất cả bài viết') }}>Xem tất cả bài viết</button></div>}
          </section>
          <footer className="feed-footer">Bạn đã đọc đến hiện tại <span>✳</span></footer>
        </main>

        <aside className="right-rail"><section className="daily-card"><div className="daily-label"><span>✦</span> MẠCH GỢI Ý</div><h3>Một chút cảm hứng cho hôm nay</h3><p>“Chú ý đến những điều nhỏ bé, vì một ngày nào đó bạn sẽ nhận ra chúng thật lớn lao.”</p><div className="quote-author"><span className="quote-line"/> — Robert Brault</div></section><section className="popular-section"><div className="rail-heading"><span>ĐANG ĐƯỢC ĐỌC</span><span className="rail-dots">···</span></div><div className="popular-item"><span className="popular-number">01</span><div><strong>Thành phố của những chiếc xe đạp</strong><small>Đời sống <span>·</span> 6 phút đọc</small></div></div><div className="popular-item"><span className="popular-number">02</span><div><strong>Vì sao ta cần những khoảng lặng?</strong><small>Văn hóa <span>·</span> 4 phút đọc</small></div></div><div className="popular-item"><span className="popular-number">03</span><div><strong>Nuôi dưỡng sự tò mò mỗi ngày</strong><small>Khám phá <span>·</span> 3 phút đọc</small></div></div></section><div className="right-note"><span className="note-line"/> Mỗi ngày một câu chuyện hay.</div></aside>
      </div>
      <nav className="mobile-nav" aria-label="Điều hướng nhanh"><button onClick={() => { setShowSaved(false); setActiveTopic('Tất cả bài viết') }}><span>✳</span>Khám phá</button><button onClick={() => setShowSaved(true)}><Icon name="bookmark" size={18}/>Đã lưu</button><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><span>⌂</span>Đầu trang</button></nav>
    </div>
  )
}

export default App
