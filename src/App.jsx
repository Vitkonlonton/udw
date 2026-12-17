import { useEffect, useMemo, useState } from 'react'
import './App.css'

const starterPosts = [
  { id: 'sample-1', author: 'An Nhiên', initials: 'AN', title: 'Một thành phố dễ sống bắt đầu từ những con đường nhỏ', body: 'Sáng nay mình đi bộ qua con hẻm cũ, thấy tiệm bánh vừa mở cửa và cô bán hoa đang tưới mấy chậu cúc. Có lẽ đôi khi điều làm ta yêu một nơi lại chẳng phải thứ gì lớn lao. #doisong #saigon', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85', category: 'Đời sống', time: '12 phút trước', likes: 128, comments: [{ id: 'c1', author: 'Minh Khoa', text: 'Một buổi sáng thật dễ chịu 🌿' }] },
  { id: 'sample-2', author: 'Minh Khoa', initials: 'MK', title: 'Trồng cây trong căn hộ nhỏ: bắt đầu với một chậu thôi', body: 'Không cần biến ban công thành khu vườn ngay ngày đầu. Một chậu húng quế cạnh cửa sổ cũng đủ làm căn bếp thơm hơn và cho bạn một lý do để chậm lại mỗi sáng. #songxanh #meohay', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1200&q=85', category: 'Đời sống', time: '38 phút trước', likes: 86, comments: [] },
  { id: 'sample-3', author: 'Hạ Vy', initials: 'HV', title: 'Cuối tuần này, thử dành một giờ không có màn hình', body: 'Pha một ấm trà, chọn cuốn sách đã nằm trên bàn lâu ngày, hoặc đơn giản là ngồi nhìn phố qua khung cửa. Một khoảng nghỉ nhỏ đôi khi giúp ta nghe rõ mình hơn. #vanhoa #cuoituan', image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=85', category: 'Văn hóa', time: '1 giờ trước', likes: 204, comments: [] },
  { id: 'sample-4', author: 'Bảo Trâm', initials: 'BT', title: 'Đi chợ sớm và những câu chuyện bắt đầu từ một bó rau', body: 'Chợ sáng có nhịp điệu riêng: tiếng cân hàng, tiếng chào nhau quen thuộc, mùi rau thơm còn đẫm sương. Một nơi bình thường nhưng luôn đầy những câu chuyện đáng nghe. #khampha #amthuc', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85', category: 'Khám phá', time: '2 giờ trước', likes: 57, comments: [] },
]

function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

async function compressImage(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) => canvas.toBlob((blob) => {
    if (!blob) { reject(new Error('Không thể xử lý ảnh này.')); return }
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  }, 'image/jpeg', 0.82))
}

function makeSupportComment(post, period) {
  const text = `${post.title} ${post.body}`.toLocaleLowerCase('vi')
  const people = ['Thu Thảo', 'Thanh Mai', 'Minh Thư', 'Ý Anh', 'Ngọc Hân', 'Gia Linh', 'Quỳnh Chi', 'Bảo Ngọc', 'Khánh Vy', 'Phương Anh', 'Hương Giang', 'Hoàng Yến']
  let messages = ['Đọc bài này thấy vui ghê 🌿', 'Cảm ơn bạn đã chia sẻ nha, mình cũng từng nghĩ vậy.', 'Bài viết dễ thương quá, mong bạn chia sẻ thêm nhé!', 'Mình thích góc nhìn này của bạn.', 'Đọc xong thấy ngày hôm nay nhẹ nhàng hơn một chút ✨']
  if (/nước hoa|hương thơm|mùi hương|thơm mát/.test(text)) messages = ['Mùi hương bạn tả nghe tươi mát quá 🌸', 'Đọc thôi đã tưởng tượng ra hương thơm dịu nhẹ rồi.', 'Bạn thấy mùi này hợp dùng ban ngày không?', 'Nghe bạn kể làm mình muốn thử mùi hương này quá!']
  else if (/thời tiết|dự báo|mưa|nắng|nhiệt độ/.test(text)) messages = ['Cảm ơn bạn nhắc nhé, hôm nay nhớ mang ô thôi ☔', 'Mong thời tiết dịu lại để mọi người ra ngoài thoải mái hơn.', 'Thông tin này hữu ích ghê, cảm ơn bạn đã chia sẻ!', 'Trời như vậy có khi ở nhà đọc sách là hợp nhất 🌦️']
  else if (/buổi sáng|chào buổi sáng|bình minh/.test(text)) messages = ['Chào buổi sáng, chúc bạn một ngày thật vui nha ☀️', 'Một lời chào dễ thương để bắt đầu ngày mới 🌤️', 'Đọc bài bạn tự nhiên thấy buổi sáng tươi hơn rồi!', 'Chúc bạn hôm nay gặp nhiều điều dễ chịu nhé 🌿']
  else if (/du lịch|khám phá|địa điểm|chuyến đi/.test(text)) messages = ['Nơi này đẹp quá, mình muốn thêm vào danh sách phải đi 🧭', 'Cảm ơn bạn kể về chuyến đi, ảnh tưởng tượng trong đầu luôn rồi!', 'Bạn thích nhất điều gì ở nơi này vậy?', 'Một gợi ý khám phá hay quá, lưu lại mới được ✨']
  else if (/cây|trồng|vườn|thiên nhiên/.test(text)) messages = ['Góc xanh này nhìn thôi đã thấy thư giãn rồi 🌱', 'Chăm cây đúng là giúp mình chậm lại một chút.', 'Cây này có dễ chăm cho người mới không bạn?', 'Mình cũng đang muốn trồng thêm một chậu nhỏ ở nhà.']
  else if (/sách|đọc|âm nhạc|phim|văn hóa/.test(text)) messages = ['Nghe hay quá, mình sẽ tìm đọc/thử xem nhé 📚', 'Mình cũng thích những câu chuyện có cảm giác như vậy.', 'Cảm ơn bạn giới thiệu, thêm được một điều hay để khám phá!', 'Bạn còn gợi ý nào cùng chủ đề không?']
  const seed = `${post.id}:${period}`
  const hash = [...seed].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 7)
  const previous = (post.comments || []).filter((comment) => comment.isSupport)
  let authorIndex = hash % people.length
  let messageIndex = (hash >>> 4) % messages.length
  for (let attempt = 0; attempt < people.length && previous.some((comment) => comment.author === people[authorIndex]); attempt += 1) authorIndex = (authorIndex + 1) % people.length
  for (let attempt = 0; attempt < messages.length && previous.some((comment) => comment.text === messages[messageIndex]); attempt += 1) messageIndex = (messageIndex + 1) % messages.length
  return { id: `support-${post.id}-${period}`, author: people[authorIndex], text: messages[messageIndex], isSupport: true }
}

function supportHash(value) {
  return [...value].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 11)
}

function Icon({ name, size = 18 }) {
  const shapes = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></>,
    bookmark: <path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-4-6 4z"/>,
    heart: <path d="M20.8 8.8c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z"/>,
    chat: <path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.7 8.7 0 0 1-4-.9L3 20l1.5-4A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 2.9 8 7Z"/>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>
}

function App() {
  const [posts, setPosts] = useState(() => readStore('mach-posts', starterPosts).map((post) => ({
    ...(post.createdAt ? post : { ...post, createdAt: Date.now(), supportPeriods: 0, supportLikes: 0 }),
    comments: (post.comments || []).filter((comment) => !/mạch.*(?:tự động|đồng hành)/i.test(comment.author)),
  })))
  const [user, setUser] = useState(() => readStore('mach-user', null))
  const [saved, setSaved] = useState(() => readStore('mach-saved', []))
  const [liked, setLiked] = useState(() => readStore('mach-liked', []))
  const [following, setFollowing] = useState(() => readStore('mach-following', []))
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [showSaved, setShowSaved] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [toast, setToast] = useState('')
  const [replyingTo, setReplyingTo] = useState('')
  const [imageMode, setImageMode] = useState('file')
  const [imagePreview, setImagePreview] = useState('')

  useEffect(() => { localStorage.setItem('mach-posts', JSON.stringify(posts)) }, [posts])
  useEffect(() => { localStorage.setItem('mach-user', JSON.stringify(user)) }, [user])
  useEffect(() => { localStorage.setItem('mach-saved', JSON.stringify(saved)) }, [saved])
  useEffect(() => { localStorage.setItem('mach-liked', JSON.stringify(liked)) }, [liked])
  useEffect(() => { localStorage.setItem('mach-following', JSON.stringify(following)) }, [following])
  useEffect(() => () => { if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview) }, [imagePreview])
  useEffect(() => {
    const addEncouragement = () => {
      if (!user?.name) return
      const now = Date.now()
      setPosts((items) => {
        let changed = false
        const updated = items.map((post) => {
        if (post.author !== user.name || !post.createdAt) return post
        const elapsedPeriods = Math.floor((now - post.createdAt) / 300000)
        const completedPeriods = post.supportPeriods || 0
        const due = elapsedPeriods - completedPeriods
        if (due <= 0) return post
        changed = true
        const newComments = []
        for (let period = completedPeriods + 1; period <= elapsedPeriods; period += 1) {
          if (supportHash(`${post.id}:${period}:chance`) % 100 < 42) newComments.push(makeSupportComment({ ...post, comments: [...(post.comments || []), ...newComments] }, period))
        }
        return {
          ...post,
          supportPeriods: elapsedPeriods,
          supportLikes: (post.supportLikes || 0) + due,
          comments: [...(post.comments || []), ...newComments],
        }
        })
        return changed ? updated : items
      })
    }
    addEncouragement()
    const timer = window.setInterval(addEncouragement, 15000)
    window.addEventListener('focus', addEncouragement)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', addEncouragement) }
  }, [user?.name])

  const filteredPosts = useMemo(() => posts.filter((post) => {
    const text = `${post.title} ${post.body} ${post.author} ${(post.comments || []).map((comment) => comment.text).join(' ')}`.toLocaleLowerCase('vi')
    const terms = query.trim().toLocaleLowerCase('vi').split(/\s+/).filter(Boolean)
    return (!showSaved || saved.includes(post.id)) && terms.every((term) => text.includes(term.replace(/^#/, '')))
  }), [posts, query, showSaved, saved])

  const requireUser = (action) => {
    if (user) action()
    else { setAuthMode('login'); setModal('auth') }
  }

  async function submitAuth(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim().toLowerCase()
    const password = String(data.get('password'))
    const accounts = readStore('mach-accounts', [])
    if (authMode === 'register') {
      const name = String(data.get('name')).trim()
      const phone = String(data.get('phone')).trim()
      const birth = String(data.get('birth'))
      if (accounts.some((account) => account.email === email)) { setToast('Email này đã được đăng ký.'); return }
      if (password.length < 8) { setToast('Mật khẩu cần có ít nhất 8 ký tự.'); return }
      const passwordHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password)))].map((byte) => byte.toString(16).padStart(2, '0')).join('')
      const account = { name, email, phone, birth, passwordHash }
      localStorage.setItem('mach-accounts', JSON.stringify([...accounts, account]))
      setUser({ name, email, phone, birth })
    } else {
      const passwordHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password)))].map((byte) => byte.toString(16).padStart(2, '0')).join('')
      const account = accounts.find((item) => item.email === email && item.passwordHash === passwordHash)
      if (!account) { setToast('Email hoặc mật khẩu chưa đúng.'); return }
      setUser({ name: account.name, email: account.email, phone: account.phone, birth: account.birth })
    }
    setToast(authMode === 'register' ? 'Tạo tài khoản thành công!' : 'Bạn đã đăng nhập.')
    setModal('')
  }

  async function submitPost(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const title = String(data.get('title')).trim()
    const body = String(data.get('body')).trim()
    if (!title || !body) return
    const uploadedFile = data.get('imageFile')
    let image = imageMode === 'url' ? String(data.get('imageUrl')).trim() : ''
    if (imageMode === 'file' && uploadedFile?.size) {
      if (uploadedFile.size > 10 * 1024 * 1024) { setToast('Ảnh cần nhỏ hơn 10 MB.'); return }
      try { image = await compressImage(uploadedFile) } catch { setToast('Không đọc được ảnh này, bạn hãy thử định dạng JPG hoặc PNG.'); return }
    }
    const createdAt = Date.now()
    setPosts((items) => [{ id: crypto.randomUUID(), author: user.name, initials: user.name.split(' ').map((part) => part[0]).slice(-2).join('').toUpperCase(), title, body, image: image || 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85', category: String(data.get('category')), time: 'vừa xong', likes: 0, comments: [], createdAt, supportPeriods: 0, supportLikes: 0 }, ...items])
    setImagePreview('')
    setModal('')
    setToast('Bài viết đã được đăng.')
  }

  function addComment(event, postId) {
    event.preventDefault()
    const text = new FormData(event.currentTarget).get('comment').toString().trim()
    if (!text || !user) return
    setPosts((items) => items.map((post) => post.id === postId ? { ...post, comments: [...(post.comments || []), { id: crypto.randomUUID(), author: user.name, text }] } : post))
    event.currentTarget.reset()
  }

  function addReply(event, postId, commentId) {
    event.preventDefault()
    const text = new FormData(event.currentTarget).get('reply').toString().trim()
    if (!text || !user) return
    setPosts((items) => items.map((post) => post.id === postId ? {
      ...post,
      comments: (post.comments || []).map((comment) => comment.id === commentId ? {
        ...comment,
        replies: [...(comment.replies || []), { id: crypto.randomUUID(), author: user.name, text }],
      } : comment),
    } : post))
    event.currentTarget.reset()
    setReplyingTo('')
  }

  function openPostForm() {
    setImageMode('file')
    setImagePreview('')
    setModal('post')
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#home" onClick={() => { setShowSaved(false); setQuery('') }}><span className="brand-mark">m</span><span>mạch<span className="brand-period">.</span></span></a>
      <label className="search-box"><Icon name="search"/><input aria-label="Tìm bài viết" placeholder="Tìm tiêu đề, nội dung hoặc #hashtag..." value={query} onChange={(event) => { setQuery(event.target.value); setShowSaved(false) }}/><span className="search-hint">#</span></label>
      <div className="top-actions">
        <button className="write-button" onClick={() => requireUser(openPostForm)}>＋ Viết bài</button>
        {user && <button className="icon-button" aria-label="Thông báo" onClick={() => setShowNotifications((value) => !value)}>♧</button>}
        {user ? <button className="profile-button" onClick={() => setModal('profile')} aria-label="Hồ sơ">{user.name[0].toUpperCase()}</button> : <button className="login-button" onClick={() => { setAuthMode('login'); setModal('auth') }}>Đăng nhập</button>}
      </div>
      {showNotifications && <div className="notification-popover"><b>Thông báo</b><p>Chào mừng bạn đến với Mạch. Hãy theo dõi tác giả yêu thích để cập nhật bài mới.</p></div>}
    </header>

    <div className="layout">
      <aside className="sidebar"><div className="side-label">GÓC ĐỌC CỦA BẠN</div><button className={`topic-link ${!showSaved ? 'active' : ''}`} onClick={() => setShowSaved(false)}><span className="topic-icon">✳</span><span>Khám phá</span></button><button className={`saved-link ${showSaved ? 'active' : ''}`} onClick={() => setShowSaved(true)}><Icon name="bookmark" size={17}/><span>Bài đã lưu</span><span className="topic-count">{saved.length}</span></button><div className="sidebar-note"><span className="note-spark">✳</span><p>Đọc chậm một chút.<br/>Giữ lại điều đáng nhớ.</p><span className="note-sign">— Mạch</span></div><div className="side-footer">Về Mạch <span>·</span> Góp ý</div></aside>

      <main className="main-content" id="feed">
        <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> KHÔNG GIAN CHIA SẺ</div><h1>{showSaved ? 'Bài viết đã lưu' : 'Dòng chảy hôm nay'}<span className="title-dot">.</span></h1><p className="page-subtitle">Những mẩu chuyện nhỏ, nối thành một ngày nhiều ý nghĩa.</p></div></section>
        <section className="composer-preview"><div className="profile-bubble">{user ? user.name[0].toUpperCase() : 'M'}</div><button onClick={() => requireUser(openPostForm)}>{user ? 'Bạn đang nghĩ gì?' : 'Đăng nhập để chia sẻ câu chuyện của bạn'}</button><span>✎</span></section>
        {!showSaved && <section className="featured-card"><img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1500&q=90" alt="Nắng sớm trên con đường ven hồ"/><div className="featured-shade"/><div className="featured-content"><span className="featured-tag">✦ &nbsp;GỢI Ý HÔM NAY</span><h2>Đôi khi, một ngày tốt đẹp<br/>chỉ cần bắt đầu thật chậm.</h2><p>5 ý tưởng nhỏ để buổi sáng của bạn dịu dàng hơn.</p></div><div className="featured-index">01 <span>/</span> 04</div></section>}
        <div className="feed-heading"><div><span className="section-kicker">{query ? 'KẾT QUẢ TÌM KIẾM' : showSaved ? 'ĐÃ ĐÁNH DẤU' : 'GẦN ĐÂY'}</span><h2>{query ? `Kết quả cho “${query}”` : showSaved ? 'Những điều bạn muốn giữ lại' : 'Mới trên Mạch'} <span>({filteredPosts.length})</span></h2></div></div>
        <section className="post-list" aria-label="Danh sách bài viết">
          {filteredPosts.map((post, index) => <article className={`post-card ${index === 0 ? 'lead-post' : ''}`} key={post.id}>
            <div className="post-top"><div className="avatar">{post.initials || post.author[0]}</div><div className="author-meta"><div><strong>{post.author}</strong><span className="category-pill coral">{post.category}</span>{user && user.name !== post.author && <button className="follow-button" onClick={() => setFollowing((items) => items.includes(post.author) ? items.filter((name) => name !== post.author) : [...items, post.author])}>{following.includes(post.author) ? 'Đang theo dõi' : '+ Theo dõi'}</button>}</div><small>{post.time}</small></div><button className={`icon-button save-button ${saved.includes(post.id) ? 'is-saved' : ''}`} onClick={() => requireUser(() => setSaved((items) => items.includes(post.id) ? items.filter((id) => id !== post.id) : [...items, post.id]))} aria-label="Lưu bài viết"><Icon name="bookmark"/></button></div>
            <div className="post-body"><div className="post-copy"><h3>{post.title}</h3><p>{post.body}</p><div className="post-actions"><button className={`action-button ${liked.includes(post.id) ? 'is-liked' : ''}`} onClick={() => requireUser(() => setLiked((items) => items.includes(post.id) ? items.filter((id) => id !== post.id) : [...items, post.id]))}><Icon name="heart" size={17}/><span>{post.likes + (post.supportLikes || 0) + (liked.includes(post.id) ? 1 : 0)}</span></button><button className="action-button" onClick={() => document.getElementById(`comment-${post.id}`)?.focus()}><Icon name="chat" size={17}/><span>{(post.comments || []).length}</span></button></div></div><img className="post-image" src={post.image} alt="Minh họa cho bài viết" loading="lazy"/></div>
            <div className="comments-area">{(post.comments || []).map((comment) => <div className={`comment-item ${comment.isSupport ? 'support-comment' : ''}`} key={comment.id}><div className="comment-line"><b>{comment.author}</b><span>{comment.text}</span></div>{comment.replies?.map((reply) => <div className="reply-item" key={reply.id}><b>{reply.author}</b><span>{reply.text}</span></div>)}{user && <button className="reply-trigger" onClick={() => setReplyingTo(replyingTo === `${post.id}-${comment.id}` ? '' : `${post.id}-${comment.id}`)}>Trả lời</button>}{replyingTo === `${post.id}-${comment.id}` && <form className="comment-form reply-form" onSubmit={(event) => addReply(event, post.id, comment.id)}><input name="reply" autoFocus placeholder={`Trả lời ${comment.author}...`} aria-label="Trả lời bình luận"/><button type="submit" aria-label="Gửi trả lời">↗</button></form>}</div>)}<form className="comment-form" onSubmit={(event) => { event.preventDefault(); requireUser(() => addComment(event, post.id)) }}><input id={`comment-${post.id}`} name="comment" placeholder={user ? 'Viết bình luận...' : 'Đăng nhập để bình luận'} aria-label="Viết bình luận"/><button type="submit" aria-label="Gửi bình luận">↗</button></form></div>
          </article>)}
          {filteredPosts.length === 0 && <div className="empty-state"><span>◌</span><h3>Không tìm thấy bài viết</h3><p>Thử tìm bằng hashtag, tiêu đề hoặc một từ xuất hiện trong nội dung.</p><button onClick={() => { setQuery(''); setShowSaved(false) }}>Xem tất cả bài viết</button></div>}
        </section><footer className="feed-footer">Bạn đã đọc đến hiện tại <span>✳</span></footer>
      </main>

      <aside className="right-rail"><section className="daily-card"><div className="daily-label"><span>✦</span> MẠCH GỢI Ý</div><h3>Một chút cảm hứng cho hôm nay</h3><p>“Chú ý đến những điều nhỏ bé, vì một ngày nào đó bạn sẽ nhận ra chúng thật lớn lao.”</p><div className="quote-author">— Robert Brault</div></section><section className="popular-section"><div className="rail-heading">CỘNG ĐỒNG MẠCH</div><p className="community-copy">Chia sẻ điều bạn quan tâm, tìm những góc nhìn mới và trò chuyện tử tế.</p>{user ? <button className="profile-action" onClick={() => setModal('profile')}>Xem hồ sơ của bạn</button> : <button className="profile-action" onClick={() => { setAuthMode('register'); setModal('auth') }}>Tạo tài khoản miễn phí</button>}</section></aside>
    </div>
    <nav className="mobile-nav"><button onClick={() => { setShowSaved(false); setQuery('') }}>✳ Khám phá</button><button onClick={() => setShowSaved(true)}>▱ Đã lưu</button><button onClick={() => requireUser(openPostForm)}>＋ Viết bài</button></nav>

    {modal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal('') }}>
      {modal === 'auth' && <section className="modal-card"><button className="modal-close" onClick={() => setModal('')}>×</button><div className="modal-brand">mạch<span>.</span></div><h2>{authMode === 'register' ? 'Tạo tài khoản Mạch' : 'Chào mừng trở lại'}</h2><p className="modal-intro">{authMode === 'register' ? 'Tạo hồ sơ để đăng bài và trò chuyện.' : 'Đăng nhập để tiếp tục tham gia cộng đồng.'}</p><form className="modal-form" onSubmit={submitAuth}>{authMode === 'register' && <><label>Họ và tên<input required name="name" autoComplete="name" placeholder="Nguyễn An Nhiên"/></label><label>Số điện thoại<input required name="phone" type="tel" autoComplete="tel" placeholder="09xx xxx xxx"/></label><label>Ngày sinh<input required name="birth" type="date"/></label></>}<label>Email<input required name="email" type="email" autoComplete="email" placeholder="ban@email.com"/></label><label>Mật khẩu<input required name="password" type="password" minLength="8" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} placeholder="Tối thiểu 8 ký tự"/></label><button className="primary-button" type="submit">{authMode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập'}</button></form><div className="auth-switch">{authMode === 'register' ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'} <button onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}>{authMode === 'register' ? 'Đăng nhập' : 'Tạo tài khoản'}</button></div><small className="local-warning">Bản thử nghiệm lưu dữ liệu trên trình duyệt này.</small></section>}
      {modal === 'post' && <section className="modal-card post-modal"><button className="modal-close" onClick={() => setModal('')}>×</button><h2>Tạo bài viết</h2><p className="modal-intro">Chia sẻ một câu chuyện hoặc điều bạn đang nghĩ.</p><form className="modal-form" onSubmit={submitPost}><label>Tiêu đề<input name="title" required maxLength="120" placeholder="Đặt tiêu đề cho bài viết"/></label><label>Nội dung<textarea name="body" required rows="6" placeholder="Bạn muốn chia sẻ điều gì? Hashtag có thể thêm như #doisong"/></label><label>Chủ đề<select name="category"><option>Đời sống</option><option>Công nghệ</option><option>Văn hóa</option><option>Khám phá</option></select></label><fieldset className="image-choice"><legend>Thêm ảnh</legend><div className="image-mode-tabs"><button type="button" className={imageMode === 'file' ? 'selected' : ''} onClick={() => { setImageMode('file'); setImagePreview('') }}>Chọn từ thiết bị</button><button type="button" className={imageMode === 'url' ? 'selected' : ''} onClick={() => { setImageMode('url'); setImagePreview('') }}>Dán đường dẫn</button></div>{imageMode === 'file' ? <label className="file-picker">Chọn ảnh từ máy<input name="imageFile" type="file" accept="image/*" onChange={(event) => setImagePreview(event.target.files?.[0] ? URL.createObjectURL(event.target.files[0]) : '')}/><small>JPG, PNG hoặc ảnh khác · tối đa 10 MB</small></label> : <label>Đường dẫn ảnh<input name="imageUrl" type="url" placeholder="https://..." onChange={(event) => setImagePreview(event.target.value)}/></label>}{imagePreview && <img className="image-preview" src={imagePreview} alt="Xem trước ảnh bài viết"/>}</fieldset><button className="primary-button" type="submit">Đăng bài</button></form></section>}
      {modal === 'profile' && <section className="modal-card"><button className="modal-close" onClick={() => setModal('')}>×</button><div className="profile-large">{user?.name?.[0]?.toUpperCase()}</div><h2>{user?.name}</h2><p className="profile-details">{user?.email}<br/>{user?.phone}<br/>Đang theo dõi {following.length} tác giả · Đã lưu {saved.length} bài</p><button className="secondary-button" onClick={() => { setUser(null); setModal(''); setToast('Bạn đã đăng xuất.') }}>Đăng xuất</button></section>}
    </div>}
    {toast && <div className="toast-message" role="status">{toast}<button onClick={() => setToast('')}>×</button></div>}
  </div>
}

export default App
