document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. Database Setup & Initial Seeding (LocalStorage)
       ========================================================================== */
    const STORAGE_KEY_POSTS = 'esport_coaching_posts';
    const STORAGE_KEY_COMMENTS = 'esport_coaching_comments';

    // Seed Initial Data if empty
    function seedInitialData() {
        if (!localStorage.getItem(STORAGE_KEY_POSTS)) {
            const initialPosts = [
                {
                    id: 'post-1',
                    title: '실버 리신 동선 피드백 부탁드립니다.',
                    author: '정글러#KR1',
                    game: 'League of Legends',
                    videoUrl: 'https://www.youtube.com/watch?v=d7010S-k7n0',
                    content: '초반 레드 버프 - 돌거북 - 칼날부리 3캠프 돌고 아래쪽 바위게 싸움 갈 때 자꾸 상대 엘리스에게 쌈싸먹혀서 죽습니다. 정글 루트를 다르게 짜야 하는 건가요? 아니면 라인 주도권이 없을 때 사려야 하는 건가요? 동선 판단 피드백 부탁드립니다.',
                    date: '2026-06-16',
                    completed: false
                },
                {
                    id: 'post-2',
                    title: '발로란트 어센트 A사이트 진입 연막 위치 피드백',
                    author: '제트장인#KR2',
                    game: 'Valorant',
                    videoUrl: 'https://www.youtube.com/watch?v=d7010S-k7n0',
                    content: '어센트 A사이트 진입할 때 아군 삥 맞춰서 연막치고 대쉬로 들어가는 과정인데, 자꾸 헤븐이나 헤븐 하단 뒤쪽에 숨어있는 적한테 긁혀서 죽습니다. 제 대쉬 들어가는 각도나 연막 위치에 수정할 점이 있을까요? 랭크는 골드3입니다.',
                    date: '2026-06-15',
                    completed: true
                },
                {
                    id: 'post-3',
                    title: '서폿 라인전 단계 시야 장악 타이밍',
                    author: '라칸좋아#KR3',
                    game: 'League of Legends',
                    videoUrl: 'https://www.youtube.com/watch?v=d7010S-k7n0',
                    content: '라칸 유저입니다. 바텀 라인 선푸시하고 강가 부쉬나 삼거리 와딩하러 나갈 때 상대 쓰레쉬가 기습 이니시걸어서 저희 원딜이 물려 죽는 상황이 자주 발생합니다. 시야 잡으러 가는 올바른 백업 타이밍이나 미니맵 시야 판단법을 배우고 싶습니다.',
                    date: '2026-06-17',
                    completed: false
                }
            ];
            localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(initialPosts));
        }

        if (!localStorage.getItem(STORAGE_KEY_COMMENTS)) {
            const initialComments = {
                'post-2': [
                    {
                        id: 'comment-2-1',
                        author: '레이나유저',
                        isCoach: false,
                        content: '오 저도 어센트 A 들어갈 때 헤븐 째는거 너무 힘들던데 코치님 피드백 궁금합니다.',
                        date: '2026-06-15 16:30'
                    },
                    {
                        id: 'comment-2-2',
                        author: '코치 Aether',
                        isCoach: true,
                        content: '반갑습니다! 올려주신 영상을 분석해보면 연막 위치 자체는 나쁘지 않으나, 진입 타이밍이 아군 소바의 리콘 화살 정보가 확인되기 전입니다. 즉 척후병의 정보 수집 완료 후 상대방의 오퍼레이터 대기 각(헤븐, 제너레이터 뒤)에 연막 플래시를 치는 콤보가 필요합니다.\n\n또한 대쉬 진입 시 에이밍이 허공에 쏠려 있습니다. 대쉬 중간에 마우스를 쓸어내리며 헤븐 아래나 사이트 뒤편으로 헤드라인 에이밍 고정하는 연습(헤드라인 유지)을 해주세요.',
                        date: '2026-06-15 19:45'
                    }
                ]
            };
            localStorage.setItem(STORAGE_KEY_COMMENTS, JSON.stringify(initialComments));
        }
    }

    seedInitialData();

    // Data Access Layer Helpers
    function getPosts() {
        return JSON.parse(localStorage.getItem(STORAGE_KEY_POSTS)) || [];
    }

    function savePosts(posts) {
        localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(posts));
    }

    function getComments(postId) {
        const allComments = JSON.parse(localStorage.getItem(STORAGE_KEY_COMMENTS)) || {};
        return allComments[postId] || [];
    }

    function saveComments(postId, comments) {
        const allComments = JSON.parse(localStorage.getItem(STORAGE_KEY_COMMENTS)) || {};
        allComments[postId] = comments;
        localStorage.setItem(STORAGE_KEY_COMMENTS, JSON.stringify(allComments));
    }


    /* ==========================================================================
       2. UI Elements & Global Selection States
       ========================================================================== */
    const boardList = document.getElementById('boardList');
    const statTotal = document.getElementById('statTotal');
    const statPending = document.getElementById('statPending');
    const statCompleted = document.getElementById('statCompleted');
    
    const filterTabs = document.querySelectorAll('.filter-tab');
    const boardSearch = document.getElementById('boardSearch');
    
    // Create Post Modal Elements
    const createPostModal = document.getElementById('createPostModal');
    const openCreateModalBtn = document.getElementById('openCreateModalBtn');
    const closeCreateModalBtn = document.getElementById('closeCreateModalBtn');
    const cancelCreateBtn = document.getElementById('cancelCreateBtn');
    const createPostForm = document.getElementById('createPostForm');
    
    // Detail Modal Elements
    const postDetailModal = document.getElementById('postDetailModal');
    const closeDetailModalBtn = document.getElementById('closeDetailModalBtn');
    const detailTitle = document.getElementById('detailTitle');
    const detailAuthor = document.getElementById('detailAuthor');
    const detailDate = document.getElementById('detailDate');
    const detailGameBadge = document.getElementById('detailGameBadge');
    const detailStatusBadge = document.getElementById('detailStatusBadge');
    const videoContainer = document.getElementById('videoContainer');
    const detailContent = document.getElementById('detailContent');
    const commentsList = document.getElementById('commentsList');
    const commentForm = document.getElementById('commentForm');

    let currentActivePostId = null;
    let currentFilter = 'all';
    let currentSearchQuery = '';


    /* ==========================================================================
       3. Video URL Helper Parser (YouTube & Twitch Embed)
       ========================================================================== */
    function parseVideoEmbedUrl(url) {
        if (!url) return '';
        
        let videoId = '';
        
        // YouTube Standard links (e.g. watch?v=...)
        if (url.includes('youtube.com/watch')) {
            try {
                const urlParams = new URLSearchParams(new URL(url).search);
                videoId = urlParams.get('v');
            } catch (e) {
                console.error('Invalid URL parsing:', e);
            }
        } 
        // YouTube Short links (e.g. youtu.be/...)
        else if (url.includes('youtu.be/')) {
            try {
                const parts = url.split('youtu.be/');
                if (parts.length > 1) {
                    videoId = parts[1].split('?')[0].split('/')[0];
                }
            } catch(e) {
                console.error(e);
            }
        }
        // YouTube Embed links (e.g. youtube.com/embed/...)
        else if (url.includes('youtube.com/embed/')) {
            try {
                const parts = url.split('youtube.com/embed/');
                if (parts.length > 1) {
                    videoId = parts[1].split('?')[0];
                }
            } catch(e) {
                console.error(e);
            }
        }

        if (videoId) {
            return `https://www.youtube.com/embed/${videoId}?autoplay=0&mute=1`;
        }

        // Return original if fallback or empty string
        return url;
    }


    /* ==========================================================================
       4. Render Dashboard Statistics & Board List
       ========================================================================== */
    function renderStats() {
        const posts = getPosts();
        const total = posts.length;
        const pending = posts.filter(p => !p.completed).length;
        const completed = posts.filter(p => p.completed).length;

        statTotal.innerText = total;
        statPending.innerText = pending;
        statCompleted.innerText = completed;
    }

    function renderBoardList() {
        boardList.innerHTML = '';
        const posts = getPosts();

        // Sort posts: newest first
        posts.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Filter posts
        const filteredPosts = posts.filter(post => {
            // Apply Status Filter Tab
            if (currentFilter === 'pending' && post.completed) return false;
            if (currentFilter === 'completed' && !post.completed) return false;

            // Apply Search Query Filter (Matches Title, Author, or Content)
            if (currentSearchQuery) {
                const query = currentSearchQuery.toLowerCase();
                const matchTitle = post.title.toLowerCase().includes(query);
                const matchAuthor = post.author.toLowerCase().includes(query);
                const matchContent = post.content.toLowerCase().includes(query);
                const matchGame = post.game.toLowerCase().includes(query);
                
                return matchTitle || matchAuthor || matchContent || matchGame;
            }

            return true;
        });

        if (filteredPosts.length === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'board-empty-message';
            emptyDiv.innerHTML = `
                <i class="fa-solid fa-folder-open"></i>
                요청된 피드백이 없습니다. 새로운 피드백 요청을 작성해 보세요!
            `;
            boardList.appendChild(emptyDiv);
            return;
        }

        // Render card items
        filteredPosts.forEach(post => {
            const item = document.createElement('div');
            item.className = 'board-item';
            
            // Generate icons according to target games
            let gameIcon = '<i class="fa-solid fa-gamepad"></i>';
            if (post.game === 'League of Legends') {
                gameIcon = '<i class="fa-solid fa-bolt-lightning"></i>';
            } else if (post.game === 'Valorant') {
                gameIcon = '<i class="fa-solid fa-crosshairs"></i>';
            } else if (post.game === 'Overwatch') {
                gameIcon = '<i class="fa-solid fa-shield-halved"></i>';
            }

            const statusText = post.completed ? '피드백 완료' : '피드백 대기중';
            const statusBadgeClass = post.completed ? 'status-badge-completed' : 'status-badge-pending';
            const statusIcon = post.completed ? '<i class="fa-solid fa-circle-check"></i>' : '<i class="fa-solid fa-hourglass-half"></i>';

            item.innerHTML = `
                <div class="post-title-col">
                    <span class="post-title-text">
                        ${post.title} 
                        <i class="fa-solid fa-video" title="영상 링크 포함"></i>
                    </span>
                    <span class="post-author-text">${post.author}</span>
                </div>
                <div class="post-game-col" data-date="${post.date}">
                    <span class="game-icon-circle">${gameIcon}</span>
                    <span>${post.game}</span>
                </div>
                <div>
                    <span class="status-badge ${statusBadgeClass}">
                        ${statusIcon} ${statusText}
                    </span>
                </div>
                <div class="post-date-col">${post.date}</div>
            `;

            // Card click listener
            item.addEventListener('click', () => {
                openPostDetail(post.id);
            });

            boardList.appendChild(item);
        });
    }


    /* ==========================================================================
       5. Post Creation Dialog Form Submissions
       ========================================================================== */
    openCreateModalBtn.addEventListener('click', () => {
        createPostForm.reset();
        createPostModal.classList.add('active');
    });

    function closeCreateModal() {
        createPostModal.classList.remove('active');
        createPostForm.reset();
    }

    closeCreateModalBtn.addEventListener('click', closeCreateModal);
    cancelCreateBtn.addEventListener('click', closeCreateModal);

    createPostForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const author = document.getElementById('postAuthor').value.trim();
        const game = document.getElementById('postGame').value;
        const title = document.getElementById('postTitle').value.trim();
        const videoUrl = document.getElementById('postVideoUrl').value.trim();
        const content = document.getElementById('postContent').value.trim();

        // Validate details
        if (!author || !title || !videoUrl || !content) {
            alert('모든 필수 항목을 입력해 주세요.');
            return;
        }

        // Get local timezone ISO Date YYYY-MM-DD
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const date = String(today.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${date}`;

        const newPost = {
            id: 'post-' + Date.now(),
            title: title,
            author: author,
            game: game,
            videoUrl: videoUrl,
            content: content,
            date: formattedDate,
            completed: false
        };

        // Save
        const posts = getPosts();
        posts.push(newPost);
        savePosts(posts);

        // Success and Close
        closeCreateModal();
        renderStats();
        renderBoardList();
    });


    /* ==========================================================================
       6. Post Detail View Dialog & Comment Feed Responses
       ========================================================================== */
    function openPostDetail(postId) {
        const posts = getPosts();
        const post = posts.find(p => p.id === postId);

        if (!post) {
            alert('게시글을 찾을 수 없습니다.');
            return;
        }

        currentActivePostId = postId;

        // Set Details in UI
        detailTitle.innerText = post.title;
        detailAuthor.innerText = post.author;
        detailDate.innerText = post.date;
        detailGameBadge.innerText = post.game;
        detailContent.innerText = post.content;

        // Reset details state badges
        const statusText = post.completed ? '피드백 완료' : '피드백 대기중';
        detailStatusBadge.innerText = statusText;
        detailStatusBadge.className = 'status-badge ' + (post.completed ? 'status-badge-completed' : 'status-badge-pending');

        // Parse Embed Link & load Video Player
        const embedUrl = parseVideoEmbedUrl(post.videoUrl);
        if (embedUrl) {
            videoContainer.innerHTML = `
                <iframe src="${embedUrl}" 
                        title="Gameplay feedback player" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowfullscreen>
                </iframe>
            `;
        } else {
            videoContainer.innerHTML = `
                <div style="padding: 3rem; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
                    <i class="fa-solid fa-circle-exclamation" style="font-size: 2rem; display: block; margin-bottom: 10px;"></i>
                    재생 가능한 비디오 링크를 찾을 수 없습니다.<br>
                    입력 링크: <a href="${post.videoUrl}" target="_blank" style="color: var(--neon-cyan); text-decoration: underline;">${post.videoUrl}</a>
                </div>
            `;
        }

        // Reset Comment Input Values
        document.getElementById('commentContent').value = '';
        document.getElementById('commentIsCoach').checked = true; // Default to Coach role check on review
        document.getElementById('commentAuthor').value = '코치 Aether';

        // Load comments
        renderCommentsList();

        // Show Modal Overlay
        postDetailModal.classList.add('active');
    }

    function closeDetailModal() {
        postDetailModal.classList.remove('active');
        videoContainer.innerHTML = ''; // Destruct video player to stop playback
        currentActivePostId = null;
    }

    closeDetailModalBtn.addEventListener('click', closeDetailModal);
    
    // Close modal on click overlay background
    postDetailModal.addEventListener('click', (e) => {
        if (e.target === postDetailModal) {
            closeDetailModal();
        }
    });

    // Render Comments inside Detailed view
    function renderCommentsList() {
        commentsList.innerHTML = '';
        const comments = getComments(currentActivePostId);

        if (comments.length === 0) {
            const noComment = document.createElement('div');
            noComment.style.textAlign = 'center';
            noComment.style.color = 'var(--text-muted)';
            noComment.style.padding = '20px 0';
            noComment.style.fontSize = '0.85rem';
            noComment.innerText = '등록된 코멘트 피드백이 없습니다.';
            commentsList.appendChild(noComment);
            return;
        }

        comments.forEach(comment => {
            const div = document.createElement('div');
            div.className = 'comment-item' + (comment.isCoach ? ' comment-coach' : '');

            const coachTag = comment.isCoach ? '<span class="coach-badge-tag">COACH</span>' : '';
            const authorIcon = comment.isCoach ? '<i class="fa-solid fa-shield-halved" style="color: var(--neon-cyan)"></i>' : '<i class="fa-regular fa-user"></i>';

            div.innerHTML = `
                <div class="comment-item-header">
                    <span class="comment-author-name">
                        ${authorIcon} ${comment.author} ${coachTag}
                    </span>
                    <span>${comment.date}</span>
                </div>
                <div class="comment-item-body">${comment.content}</div>
            `;
            
            commentsList.appendChild(div);
        });

        // Scroll comment list to bottom automatically
        commentsList.scrollTop = commentsList.scrollHeight;
    }

    // Submit Comment Form
    commentForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const author = document.getElementById('commentAuthor').value.trim();
        const content = document.getElementById('commentContent').value.trim();
        const isCoach = document.getElementById('commentIsCoach').checked;

        if (!author || !content) {
            alert('댓글 내용을 작성해 주세요.');
            return;
        }

        // Format DateTime String YYYY-MM-DD HH:MM
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const hh = String(now.getHours()).padStart(2, '0');
        const min = String(now.getMinutes()).padStart(2, '0');
        const datetimeString = `${yyyy}-${mm}-${dd} ${hh}:${min}`;

        const newComment = {
            id: 'comment-' + Date.now(),
            author: author,
            isCoach: isCoach,
            content: content,
            date: datetimeString
        };

        // Add Comment
        const comments = getComments(currentActivePostId);
        comments.push(newComment);
        saveComments(currentActivePostId, comments);

        // If the comment was left by a coach, update post status to COMPLETED
        if (isCoach) {
            const posts = getPosts();
            const postIndex = posts.findIndex(p => p.id === currentActivePostId);
            if (postIndex > -1 && !posts[postIndex].completed) {
                posts[postIndex].completed = true;
                savePosts(posts);
                
                // Update detailed badges in real time
                detailStatusBadge.innerText = '피드백 완료';
                detailStatusBadge.className = 'status-badge status-badge-completed';
            }
        }

        // Clear content field and re-render
        document.getElementById('commentContent').value = '';
        renderCommentsList();
        renderStats();
        renderBoardList();
    });


    /* ==========================================================================
       7. Tabs Filtering & Real-time Search Box Input Listener
       ========================================================================== */
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            currentFilter = tab.dataset.filter;
            renderBoardList();
        });
    });

    boardSearch.addEventListener('input', (e) => {
        currentSearchQuery = e.target.value;
        renderBoardList();
    });


    /* ==========================================================================
       8. Initial Render Launches
       ========================================================================== */
    renderStats();
    renderBoardList();

});
