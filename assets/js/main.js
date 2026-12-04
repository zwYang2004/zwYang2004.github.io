// Main JS Core for Zhiwen Yang's Academic Website

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. Dark/Light Theme Toggle
    // ==========================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const toggleIcon = themeToggleBtn.querySelector('i');
    
    // Check local storage or system preference
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const currentTheme = localStorage.getItem('theme') || (prefersDark ? 'dark' : 'light');
    if (currentTheme === 'dark') {
        document.documentElement.classList.remove('light-mode');
        document.documentElement.classList.add('dark-mode');
        toggleIcon.className = 'fa-solid fa-sun';
    } else {
        document.documentElement.classList.remove('dark-mode');
        document.documentElement.classList.add('light-mode');
        toggleIcon.className = 'fa-solid fa-moon';
    }
    
    themeToggleBtn.addEventListener('click', () => {
        if (document.documentElement.classList.contains('dark-mode')) {
            document.documentElement.classList.remove('dark-mode');
            document.documentElement.classList.add('light-mode');
            toggleIcon.className = 'fa-solid fa-moon';
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.classList.remove('light-mode');
            document.documentElement.classList.add('dark-mode');
            toggleIcon.className = 'fa-solid fa-sun';
            localStorage.setItem('theme', 'dark');
        }
    });

    // ==========================================
    // 2. SPA Hash-based Tab Routing & Header Scroll Hide
    // ==========================================
    const header = document.getElementById('header');
    const navLinks = document.querySelectorAll('.nav-link');
    let lastScroll = 0;
    
    // Hide/Show navbar based on scroll direction
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        if (currentScroll > 150) {
            if (currentScroll > lastScroll) {
                header.style.transform = 'translateY(-100%)';
            } else {
                header.style.transform = 'translateY(0)';
            }
        } else {
            header.style.transform = 'translateY(0)';
        }
        lastScroll = currentScroll;
    });

    function handleRouting() {
        const hash = window.location.hash || '#home';
        
        // Subpage routing for detailed academic blog posts
        if (hash.startsWith('#blog-post/')) {
            const postId = hash.replace('#blog-post/', '');
            const post = typeof BLOG_POSTS !== 'undefined' ? BLOG_POSTS.find(p => p.id === postId) : null;
            
            if (post) {
                document.querySelectorAll('.page-tab').forEach(tab => {
                    tab.style.display = 'none';
                    tab.style.opacity = 0;
                });
                
                const targetTab = document.getElementById('tab-blog-post');
                if (targetTab) {
                    targetTab.style.display = 'block';
                    targetTab.style.opacity = 1;
                    renderDetailedBlogPost(post);
                    
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === '#blog') {
                            link.classList.add('active');
                        }
                    });
                    
                    window.scrollTo({ top: 0, behavior: 'instant' });
                }
                return;
            }
        }
        
        const targetTabId = 'tab-' + hash.replace('#', '');
        const targetTab = document.getElementById(targetTabId);
        
        if (targetTab) {
            // Hide all tabs
            document.querySelectorAll('.page-tab').forEach(tab => {
                tab.style.display = 'none';
                tab.style.opacity = 0;
            });
            
            // Show target tab
            targetTab.style.display = 'block';
            targetTab.style.opacity = 1;
            
            // Update active state in nav links
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === hash) {
                    link.classList.add('active');
                }
            });
            
            // Scroll back to top
            window.scrollTo({ top: 0, behavior: 'instant' });
            
            // Trigger horizontal timeline flow line animation when switching to experience tab
            if (hash === '#experience') {
                const flowLine = document.getElementById('timeline-flow');
                if (flowLine) {
                    // Let the thread breathe then run animation
                    setTimeout(() => {
                        flowLine.style.strokeDashoffset = '0';
                        
                        // Cascade animate node dots
                        const timelineNodes = document.querySelectorAll('.timeline-node');
                        timelineNodes.forEach((node, index) => {
                            setTimeout(() => {
                                node.querySelector('.node-dot').style.transform = 'scale(1.2)';
                                node.querySelector('.node-dot').style.backgroundColor = 'var(--accent-cyan)';
                                if (node.classList.contains('node-future')) {
                                    node.querySelector('.node-dot').style.backgroundColor = 'var(--accent-purple)';
                                }
                            }, index * 120);
                        });
                    }, 200);
                }
            }
            
            // Initialize Blog rendering when switching to blog tab
            if (hash === '#blog') {
                renderBlogPosts();
            }
            
            // Initialize Contact page feedback form when switching to contact tab
            if (hash === '#contact') {
                renderBlogPosts(); // Populate the dropdown select field
                if (typeof initDiscussionForum === 'function') {
                    initDiscussionForum();
                }
            }
        }
    }
    
    window.addEventListener('hashchange', handleRouting);
    // Initial routing call
    handleRouting();

    // ==========================================
    // 2a. Mobile Navigation Toggle Menu Handler
    // ==========================================
    const mobileNavToggle = document.getElementById('mobile-nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (mobileNavToggle && navMenu) {
        mobileNavToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navMenu.classList.toggle('open');
            mobileNavToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            const icon = mobileNavToggle.querySelector('i');
            if (icon) {
                icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
            }
        });
        
        // Close menu when clicking nav links
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                mobileNavToggle.setAttribute('aria-expanded', 'false');
                const icon = mobileNavToggle.querySelector('i');
                if (icon) {
                    icon.className = 'fa-solid fa-bars';
                }
            });
        });

        // Close menu when clicking outside of navbar
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !mobileNavToggle.contains(e.target)) {
                navMenu.classList.remove('open');
                mobileNavToggle.setAttribute('aria-expanded', 'false');
                const icon = mobileNavToggle.querySelector('i');
                if (icon) {
                    icon.className = 'fa-solid fa-bars';
                }
            }
        });
    }

    // ==========================================
    // 2b. Bilingual Bio Toggle (EN/ZH Switcher)
    // ==========================================
    const bioButtons = document.querySelectorAll('.bio-btn');
    const bioEn = document.getElementById('bio-en');
    const bioZh = document.getElementById('bio-zh');
    
    bioButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            
            // Save selection to local storage
            localStorage.setItem('preferred-lang', lang);
            
            // Sync all language toggle buttons active states
            bioButtons.forEach(b => {
                if (b.getAttribute('data-lang') === lang) {
                    b.classList.add('active');
                } else {
                    b.classList.remove('active');
                }
            });
            
            // Toggle bio elements
            if (lang === 'zh') {
                if (bioEn) bioEn.style.display = 'none';
                if (bioZh) {
                    bioZh.style.display = 'block';
                    bioZh.style.opacity = 1;
                }
            } else {
                if (bioZh) bioZh.style.display = 'none';
                if (bioEn) {
                    bioEn.style.display = 'block';
                    bioEn.style.opacity = 1;
                }
            }

            // Sync other language-toggleable elements on the page (Research page, etc.)
            const enElements = document.querySelectorAll('.lang-en');
            const zhElements = document.querySelectorAll('.lang-zh');
            if (lang === 'zh') {
                enElements.forEach(el => el.style.display = 'none');
                zhElements.forEach(el => {
                    const isInline = ['SPAN', 'I', 'B', 'STRONG', 'A'].includes(el.tagName);
                    el.style.display = isInline ? 'inline' : 'block';
                    el.style.opacity = 1;
                });
            } else {
                zhElements.forEach(el => el.style.display = 'none');
                enElements.forEach(el => {
                    const isInline = ['SPAN', 'I', 'B', 'STRONG', 'A'].includes(el.tagName);
                    el.style.display = isInline ? 'inline' : 'block';
                    el.style.opacity = 1;
                });
            }
        });
    });

    // Restore preferred language
    const preferredLang = localStorage.getItem('preferred-lang') || 'en';
    const initialLangBtn = document.querySelector(`.bio-btn[data-lang="${preferredLang}"]`);
    if (initialLangBtn) {
        initialLangBtn.click();
    }

    // ==========================================
    // 3. Scroll Entrance Animations (IntersectionObserver)
    // ==========================================
    const animateElements = document.querySelectorAll('.animate-on-scroll');
    
    const elementObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                // Unobserve after showing
                elementObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    animateElements.forEach(el => {
        elementObserver.observe(el);
    });

    // ==========================================
    // 4. Figure Lightbox / Image Zoom Viewer
    // ==========================================
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    const modalCaption = document.getElementById('modal-caption');
    const closeBtn = document.querySelector('.modal-close');
    
    // Event listeners on publication and gallery visual elements
    const zoomableElements = document.querySelectorAll('.pub-visual, .pub-row-thumb, .home-pub-thumb, .gallery-image-box');
    
    zoomableElements.forEach(element => {
        element.addEventListener('click', () => {
            const img = element.querySelector('img');
            if (img) {
                modal.style.display = 'flex';
                modalImg.src = img.src;
                modalImg.style.opacity = 1;
                modalCaption.textContent = img.alt || "Research Figure View";
            }
        });
    });
    
    const closeModal = () => {
        modal.style.display = 'none';
    };
    
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // ==========================================
    // 4b. BibTeX Citation Toggle & Copy Handler
    // ==========================================
    const bibtexToggles = document.querySelectorAll('.btn-bibtex-toggle');
    bibtexToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const targetId = toggle.getAttribute('data-target');
            const panel = document.getElementById(targetId);
            if (panel) {
                const isHidden = panel.style.display === 'none';
                panel.style.display = isHidden ? 'block' : 'none';
                toggle.classList.toggle('active', isHidden);
            }
        });
    });

    const copyBibtexBtns = document.querySelectorAll('.btn-copy-bibtex');
    copyBibtexBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const codeBlock = document.getElementById(targetId);
            if (codeBlock) {
                const textToCopy = codeBlock.textContent;
                navigator.clipboard.writeText(textToCopy).then(() => {
                    // Visual feedback
                    const originalText = btn.innerHTML;
                    btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                    
                    // Style feedback
                    btn.style.borderColor = 'var(--accent-purple)';
                    btn.style.color = 'var(--accent-purple)';
                    
                    setTimeout(() => {
                        btn.innerHTML = originalText;
                        btn.style.borderColor = '';
                        btn.style.color = '';
                    }, 2000);
                }).catch(err => {
                    console.error('Failed to copy BibTeX: ', err);
                });
            }
        });
    });

    // ==========================================
    // 6. Footer Actions: CV Print & Share Links
    // ==========================================
    document.querySelectorAll('.js-print-cv, #btn-print-cv').forEach((printCvBtn) => {
        if (printCvBtn.getAttribute('data-bound-print')) return;
        printCvBtn.setAttribute('data-bound-print', 'true');
        printCvBtn.addEventListener('click', () => {
            window.print();
        });
    });

    const copyUrlBtn = document.getElementById('btn-copy-url');
    if (copyUrlBtn) {
        copyUrlBtn.addEventListener('click', () => {
            const currentUrl = window.location.origin + window.location.pathname;
            navigator.clipboard.writeText(currentUrl).then(() => {
                const originalIcon = copyUrlBtn.innerHTML;
                copyUrlBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
                copyUrlBtn.style.background = 'var(--accent-cyan)';
                copyUrlBtn.style.color = '#ffffff';
                
                setTimeout(() => {
                    copyUrlBtn.innerHTML = originalIcon;
                    copyUrlBtn.style.background = '';
                    copyUrlBtn.style.color = '';
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy site URL: ', err);
            });
        });
    }

    // ==========================================
    // 7. Dynamic Blog Post Rendering Handler
    // ==========================================
    // Helper to initialize session likes counters (honestly starting from 0)
    function initMetrics() {
        if (typeof BLOG_POSTS === 'undefined') return;
        BLOG_POSTS.forEach(post => {
            if (localStorage.getItem(`likes_${post.id}`) === null) {
                localStorage.setItem(`likes_${post.id}`, '0');
            }
        });
    }

    function renderBlogPosts() {
        initMetrics();
        
        const commentariesContainer = document.getElementById('pnas-commentaries-list');
        const newsContainer = document.getElementById('pnas-news-list');
        const trendingContainer = document.getElementById('pnas-trending-list');

        // Populate discussion form dropdown with current blog post titles
        const topicDropdown = document.getElementById('feedback-topic');
        if (topicDropdown && typeof BLOG_POSTS !== 'undefined' && BLOG_POSTS.length > 0) {
            topicDropdown.innerHTML = `
                <option value="General Inquiry / 其它学术探讨">General Inquiry / 其它学术探讨</option>
                <option value="Research Collaboration / 科研合作探讨">Research Collaboration / 科研合作探讨</option>
                <option value="Proteomics & Machine Learning / 蛋白质组与机器学习">Proteomics & Machine Learning / 蛋白质组与机器学习</option>
                <option value="VitaGRN & Network Inference / 基因网络调控建模">VitaGRN & Network Inference / 基因网络调控建模</option>
                <option value="PhD Opportunities & Recruitment / 博士招募与科研机会交流">PhD Opportunities & Recruitment / 博士招募与科研机会交流</option>
            `;
            BLOG_POSTS.forEach(post => {
                const option = document.createElement('option');
                option.value = post.titleEn;
                option.textContent = `${post.titleZh} (${post.titleEn})`;
                topicDropdown.appendChild(option);
            });
        }
        
        if (typeof BLOG_POSTS === 'undefined' || BLOG_POSTS.length === 0) return;
        
        if (commentariesContainer) commentariesContainer.innerHTML = '';
        if (newsContainer) newsContainer.innerHTML = '';
        if (trendingContainer) trendingContainer.innerHTML = '';
        
        // Sort by date descending (most recent first)
        const sortedPosts = [...BLOG_POSTS].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        sortedPosts.forEach(post => {
            const likes = localStorage.getItem(`likes_${post.id}`) || '0';
            
            if (post.category === 'Commentary') {
                if (!commentariesContainer) return;
                const article = document.createElement('article');
                article.className = 'blog-post-card';
                
                const tagsHtml = post.tags.map(t => `<span class="blog-post-tag">#${t}</span>`).join('');
                
                article.innerHTML = `
                    <!-- English Version -->
                    <div class="lang-en">
                        <a href="#blog-post/${post.id}" style="text-decoration: none; color: inherit;">
                            <h4 class="blog-post-title" style="cursor: pointer; transition: var(--transition-fast);">${post.titleEn}</h4>
                        </a>
                        <div class="blog-post-meta">
                            <span class="blog-post-date"><i class="fa-regular fa-calendar-days"></i> ${post.date}</span>
                            <span class="blog-post-readtime"><i class="fa-regular fa-clock"></i> ${post.readTimeEn}</span>
                            <div class="blog-post-tags">${tagsHtml}</div>
                        </div>
                        <p class="blog-post-summary">${post.summaryEn}</p>
                    </div>
                    
                    <!-- Chinese Version -->
                    <div class="lang-zh" style="display: none;">
                        <a href="#blog-post/${post.id}" style="text-decoration: none; color: inherit;">
                            <h4 class="blog-post-title" style="cursor: pointer; transition: var(--transition-fast);">${post.titleZh}</h4>
                        </a>
                        <div class="blog-post-meta">
                            <span class="blog-post-date"><i class="fa-regular fa-calendar-days"></i> ${post.date}</span>
                            <span class="blog-post-readtime"><i class="fa-regular fa-clock"></i> ${post.readTimeZh}</span>
                            <div class="blog-post-tags">${tagsHtml}</div>
                        </div>
                        <p class="blog-post-summary">${post.summaryZh}</p>
                    </div>
                    
                    <a href="#blog-post/${post.id}" class="btn-read-more" style="margin-top: 1rem; text-decoration: none;">
                        <span class="lang-en">Read Full Commentary <i class="fa-solid fa-arrow-right-long"></i></span>
                        <span class="lang-zh" style="display:none;">阅读学术评论 <i class="fa-solid fa-arrow-right-long"></i></span>
                    </a>
                `;
                commentariesContainer.appendChild(article);
            } else {
                const targetContainer = post.category === 'News' ? newsContainer : trendingContainer;
                if (!targetContainer) return;
                
                const article = document.createElement('article');
                article.className = 'pnas-small-card';
                
                article.innerHTML = `
                    <!-- English Version -->
                    <div class="lang-en">
                        <a href="#blog-post/${post.id}" style="text-decoration: none; color: inherit;">
                            <h4 class="pnas-small-title">${post.titleEn}</h4>
                        </a>
                        <p class="pnas-small-summary">${post.summaryEn}</p>
                        <div class="pnas-card-metrics">
                            <span class="pnas-card-metric-item"><i class="fa-regular fa-calendar"></i> ${post.date}</span>
                        </div>
                    </div>
                    
                    <!-- Chinese Version -->
                    <div class="lang-zh" style="display: none;">
                        <a href="#blog-post/${post.id}" style="text-decoration: none; color: inherit;">
                            <h4 class="pnas-small-title">${post.titleZh}</h4>
                        </a>
                        <p class="pnas-small-summary">${post.summaryZh}</p>
                        <div class="pnas-card-metrics">
                            <span class="pnas-card-metric-item"><i class="fa-regular fa-calendar"></i> ${post.date}</span>
                        </div>
                    </div>
                `;
                targetContainer.appendChild(article);
            }
        });
        
        // Sync bilingual tags of newly generated cards
        const currentLangBtn = document.querySelector('.bio-btn.active');
        const lang = currentLangBtn ? currentLangBtn.getAttribute('data-lang') : 'en';
        if (typeof toggleStaticBilingual === 'function') {
            toggleStaticBilingual(lang);
        }
    }

    // Setup Scroll Spy for detailed reader Table of Contents
    function setupScrollSpy() {
        const sections = ['sec-significance', 'sec-abstract', 'sec-results', 'sec-references', 'feedback-section'];
        const tocItems = document.querySelectorAll('.pnas-toc-item');
        
        window.addEventListener('scroll', () => {
            let currentActive = '';
            sections.forEach(secId => {
                const element = document.getElementById(secId);
                if (element) {
                    const rect = element.getBoundingClientRect();
                    // Active if section top is near or passed the top header threshold
                    if (rect.top <= 200) {
                        currentActive = secId;
                    }
                }
            });
            
            tocItems.forEach(item => {
                item.classList.remove('active');
                if (item.getAttribute('href') === `#${currentActive}`) {
                    item.classList.add('active');
                }
            });
        });
    }

    // Helper to render detailed PNAS/Nature style blog post
    function renderDetailedBlogPost(post) {
        const breadcrumb = document.querySelector('.reader-breadcrumb');
        if (breadcrumb) {
            breadcrumb.textContent = ` / ${post.titleEn}`;
        }
        
        const titleField = document.getElementById('paper-title-field');
        if (titleField) titleField.textContent = post.titleEn;
        
        const dateField = document.getElementById('paper-date-field');
        if (dateField) dateField.textContent = post.date;
        
        const readField = document.getElementById('paper-read-field');
        if (readField) readField.textContent = post.readTimeEn;
        
        // Detailed page stats row requires no metrics binding since views/likes were removed
        
        // Dynamically set category value
        const sectorField = document.getElementById('paper-sector-field');
        if (sectorField) sectorField.textContent = post.category;
        
        const contentField = document.getElementById('paper-content-field');
        if (contentField) {
            const currentLangBtn = document.querySelector('.bio-btn.active');
            const lang = currentLangBtn ? currentLangBtn.getAttribute('data-lang') : 'en';
            
            let contentHtml = lang === 'zh' ? post.contentZh : post.contentEn;
            
            // Build PNAS-style References HTML
            if (post.references && post.references.length > 0) {
                const refTitle = lang === 'zh' ? '参考文献 (References)' : 'References';
                let refsHtml = '';
                
                post.references.forEach(ref => {
                    let actionLinks = `<a href="${ref.viewLink}" target="_blank" class="pnas-ref-btn-view">View</a>`;
                    if (ref.pubmedLink) {
                        actionLinks += ` <span class="pnas-ref-divider">|</span> <a href="${ref.pubmedLink}" target="_blank" class="pnas-ref-link">PubMed</a>`;
                    }
                    if (ref.scholarLink) {
                        actionLinks += ` <span class="pnas-ref-divider">|</span> <a href="${ref.scholarLink}" target="_blank" class="pnas-ref-link">Google Scholar</a>`;
                    }
                    
                    refsHtml += `
                        <div class="pnas-reference-item">
                            <div class="pnas-ref-number">${ref.id}</div>
                            <div class="pnas-ref-body">
                                <div class="pnas-ref-text">${ref.citation}</div>
                                <div class="pnas-ref-actions">
                                    ${actionLinks}
                                </div>
                            </div>
                        </div>
                    `;
                });
                
                contentHtml += `
                    <div class="paper-references" id="sec-references">
                        <h2>${refTitle}</h2>
                        <div class="pnas-references-list">
                            ${refsHtml}
                        </div>
                    </div>
                `;
            }
            
            contentField.innerHTML = contentHtml;
        }
        
        // Sync language toggle inside detailed reader
        const currentLangBtn = document.querySelector('.bio-btn.active');
        const lang = currentLangBtn ? currentLangBtn.getAttribute('data-lang') : 'en';
        if (typeof toggleStaticBilingual === 'function') {
            toggleStaticBilingual(lang);
        }
        
        // Bind dynamic feedback commentary form for this post
        if (typeof initPaperFeedbackForm === 'function') {
            initPaperFeedbackForm(post.titleEn);
        }
        
        // Trigger scroll spy
        setupScrollSpy();
    }
    
    // Expose to global scope
    window.renderBlogPosts = renderBlogPosts;
    window.renderDetailedBlogPost = renderDetailedBlogPost;
});
