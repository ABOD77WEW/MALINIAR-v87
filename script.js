document.addEventListener('DOMContentLoaded', () => {
    // Ensure page starts at top on refresh
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Theme Toggle Logic
    const themeCheckbox = document.getElementById('checkbox');
    const htmlElement = document.documentElement;
    const savedTheme = localStorage.getItem('maliniar-theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);
    if (themeCheckbox) {
        themeCheckbox.checked = (savedTheme === 'light');

        themeCheckbox.addEventListener('change', () => {
            const newTheme = themeCheckbox.checked ? 'light' : 'dark';
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('maliniar-theme', newTheme);
        });
    }

    // Navigation Active State (Simple for multi-page)
    const navItems = document.querySelectorAll('.nav-item');
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    navItems.forEach(item => {
        const link = item.querySelector('a');
        if (link && link.getAttribute('href') === currentPath) {
            item.classList.add('active');
        }
    });

    // Tab Switching Logic
    const tabs = document.querySelectorAll('.nav-item[data-tab]');
    const contents = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = tab.getAttribute('data-tab');
            const targetId = `tab-${tabName}`;
            const targetContent = document.getElementById(targetId);

            if (targetContent) {
                e.preventDefault();
                // Update active tab UI
                tabs.forEach(t => t.classList.remove('active'));
                
                // Keep parent tabs highlighted when inside analysis pages
                const characterRelatedTabs = ['character-analysis', 'zoro-analysis', 'sanji-analysis', 'subaru-analysis', 'emilia-analysis', 'rem-ram-analysis'];
                const isCharacterRelated = characterRelatedTabs.includes(tabName);
                const isRiwayatiRelated = tabName === 'riwayati-chapters';
                
                if (tabName.includes('analysis') || tabName.includes('episode') || tabName.includes('rezero')) {
                    const parentTab = isCharacterRelated ? 'characters' : 'series';
                    const parentNavItem = Array.from(tabs).find(t => t.getAttribute('data-tab') === parentTab);
                    if(parentNavItem) parentNavItem.classList.add('active');
                } else if (isRiwayatiRelated) {
                    // Keep رواياتي tab highlighted when viewing chapters
                    const riwayatiNavItem = document.getElementById('nav-riwayati');
                    if (riwayatiNavItem) riwayatiNavItem.classList.add('active');
                } else {
                    tab.classList.add('active');
                }

                // Update active content
                contents.forEach(c => c.classList.remove('active'));
                targetContent.classList.add('active');

                // Ensure page starts at the top
                window.scrollTo({ top: 0, behavior: 'instant' });

                // Vibrate effect
                if (navigator.vibrate) navigator.vibrate(50);
            }
        });
    });

    // Home tab click handler (no anchor link)
    const homeNavItem = document.getElementById('nav-home');
    if (homeNavItem) {
        homeNavItem.addEventListener('click', (e) => {
            e.preventDefault();
            tabs.forEach(t => t.classList.remove('active'));
            homeNavItem.classList.add('active');
            contents.forEach(c => c.classList.remove('active'));
            const homeContent = document.getElementById('tab-home');
            if (homeContent) homeContent.classList.add('active');
            window.scrollTo({ top: 0, behavior: 'instant' });
        });
    }

    // Maintenance popup logic for disabled tabs
    const maintenanceOverlay = document.getElementById('maintenance-overlay');
    const maintenanceCloseBtn = document.getElementById('maintenance-close-btn');
    const disabledTabs = document.querySelectorAll('.nav-item--disabled[data-maintenance]');

    disabledTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (maintenanceOverlay) {
                maintenanceOverlay.style.display = 'flex';
                // Re-trigger animation
                const modal = maintenanceOverlay.querySelector('.maintenance-modal');
                if (modal) {
                    modal.style.animation = 'none';
                    modal.offsetHeight; // reflow
                    modal.style.animation = 'modalPopIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
                }
            }
        });
    });

    if (maintenanceCloseBtn && maintenanceOverlay) {
        maintenanceCloseBtn.addEventListener('click', () => {
            maintenanceOverlay.style.display = 'none';
        });
        // Close on overlay background click
        maintenanceOverlay.addEventListener('click', (e) => {
            if (e.target === maintenanceOverlay) {
                maintenanceOverlay.style.display = 'none';
            }
        });
        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && maintenanceOverlay.style.display === 'flex') {
                maintenanceOverlay.style.display = 'none';
            }
        });
    }

    // Button click effect
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', function() {
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }
        });
    });

    // Image Loader logic
    function initImageLoaders() {
        const images = document.querySelectorAll('img:not(.no-shimmer)');
        images.forEach(img => {
            if (img.complete) {
                img.classList.add('loaded');
            } else {
                img.onload = () => {
                    img.classList.add('loaded');
                };
            }
        });
    }

    initImageLoaders();

    // Randomize Character Cards Distribution
    function shuffleCharacters() {
        const characterGrid = document.querySelector('#tab-characters .series-grid-main');
        if (characterGrid) {
            const cards = Array.from(characterGrid.children);
            // Fisher-Yates shuffle
            for (let i = cards.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                characterGrid.appendChild(cards[j]);
            }
        }
    }

    // shuffleCharacters();

    // ================================================================
    //  CHARACTER SEARCH — Full Suggestions System
    // ================================================================
    const charInput      = document.getElementById('character-search');
    const charSuggestBox = document.getElementById('char-suggestions');
    const charClearBtn   = document.getElementById('char-clear-btn');
    const charCount      = document.getElementById('char-results-count');

    // — Character catalog: must match the cards in #tab-characters —
    const CHAR_CATALOG = [
        {
            name  : 'Monkey D. Luffy',
            anime : 'One Piece',
            thumb : 'images/luffy.png',
            tab   : 'character-analysis'
        },
        {
            name  : 'Roronoa Zoro',
            anime : 'One Piece',
            thumb : 'images/zoro.png',
            tab   : 'zoro-analysis'
        },
        {
            name  : 'Vinsmoke Sanji',
            anime : 'One Piece',
            thumb : 'images/sanji.png',
            tab   : 'sanji-analysis'
        },
        {
            name  : 'Subaru Natsuki',
            anime : 'Re:Zero',
            thumb : 'images/subaru.png',
            tab   : 'subaru-analysis'
        },
        {
            name  : 'Emilia',
            anime : 'Re:Zero',
            thumb : 'images/Emilia.png',
            tab   : 'emilia-analysis'
        },
        {
            name  : 'Rem & Ram',
            anime : 'Re:Zero',
            thumb : 'images/rem&ram.png',
            tab   : 'rem-ram-analysis'
        }
    ];

    if (charInput && charSuggestBox) {
        let charFocusIdx = -1;

        function charHighlight(text, term) {
            if (!term) return text;
            const re = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
            return text.replace(re, '<mark>$1</mark>');
        }

        function goToChar(tab) {
            const navItem = document.querySelector(`.nav-item[data-tab='${tab}']`);
            if (navItem) { 
                navItem.click(); 
                // Force a scroll to top just in case
                window.scrollTo({ top: 0, behavior: 'instant' }); 
            } else {
                // Fallback: manually activate if navItem not found for some reason
                const targetContent = document.getElementById(`tab-${tab}`);
                if (targetContent) {
                    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                    targetContent.classList.add('active');
                    window.scrollTo({ top: 0, behavior: 'instant' });
                }
            }
            closeCharSuggestions();
            charInput.value = '';
            charClearBtn.classList.remove('visible');
            charCount.classList.remove('visible');
            resetCharCards();
        }

        function closeCharSuggestions() {
            charSuggestBox.classList.remove('open');
            charFocusIdx = -1;
        }

        function resetCharCards() {
            document.querySelectorAll('#tab-characters .character-card').forEach(c => c.style.display = '');
            const nr = document.getElementById('char-no-results');
            if (nr) nr.style.display = 'none';
        }

        function showCharSuggestions(term) {
            const matches = CHAR_CATALOG.filter(c =>
                c.name.toLowerCase().includes(term) ||
                c.anime.toLowerCase().includes(term)
            );
            charSuggestBox.innerHTML = '';
            charFocusIdx = -1;

            if (matches.length === 0) {
                charSuggestBox.innerHTML = `
                    <div class="suggestions-empty">
                        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5">
                            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                            <line x1="8" y1="11" x2="14" y2="11"/>
                        </svg>
                        No results for "<strong>${term}</strong>"
                    </div>`;
                charSuggestBox.classList.add('open');
                return;
            }

            // Header
            const label = document.createElement('div');
            label.className = 'suggestions-label';
            label.textContent = `${matches.length} character${matches.length > 1 ? 's' : ''}`;
            charSuggestBox.appendChild(label);

            matches.forEach((char, i) => {
                const item = document.createElement('div');
                item.className = 'suggestion-item';
                item.setAttribute('role', 'option');
                item.innerHTML = `
                    <img class="suggestion-thumb" src="${char.thumb}" alt="${char.name}" loading="lazy"
                         style="border-radius:50%;width:48px;height:48px;object-fit:cover;">
                    <div class="suggestion-info">
                        <div class="suggestion-name">${charHighlight(char.name, term)}</div>
                        <div class="suggestion-meta">
                            <span class="suggestion-type">${char.anime}</span>
                        </div>
                    </div>
                    <svg class="suggestion-arrow" viewBox="0 0 24 24" width="18" height="18" fill="none"
                         stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"/>
                    </svg>`;

                item.addEventListener('mousedown', e => { e.preventDefault(); goToChar(char.tab); });
                item.addEventListener('mousemove', () => setCharFocus(i));
                charSuggestBox.appendChild(item);
            });

            // Footer hints
            const footer = document.createElement('div');
            footer.className = 'suggestions-footer';
            footer.innerHTML = `
                <span class="kbd-hint"><span class="kbd">↑</span><span class="kbd">↓</span> navigate</span>
                <span class="kbd-hint"><span class="kbd">↵</span> select</span>
                <span class="kbd-hint"><span class="kbd">Esc</span> close</span>`;
            charSuggestBox.appendChild(footer);
            charSuggestBox.classList.add('open');
        }

        function setCharFocus(index) {
            const items = charSuggestBox.querySelectorAll('.suggestion-item');
            items.forEach(it => it.classList.remove('focused'));
            if (index >= 0 && index < items.length) {
                items[index].classList.add('focused');
                items[index].scrollIntoView({ block: 'nearest' });
            }
            charFocusIdx = index;
        }

        function filterCharCards(term) {
            const cards = document.querySelectorAll('#tab-characters .character-card');
            let visible = 0;
            cards.forEach(card => {
                const name = card.querySelector('.character-name')?.textContent.toLowerCase() || '';
                const show = name.includes(term);
                card.style.display = show ? '' : 'none';
                if (show) visible++;
            });
            if (term) { charCount.textContent = visible; charCount.classList.add('visible'); }
            else { charCount.classList.remove('visible'); }

            let nr = document.getElementById('char-no-results');
            if (!nr) {
                nr = document.createElement('p');
                nr.id = 'char-no-results';
                nr.style.cssText = 'text-align:center;color:var(--text-secondary);font-size:16px;font-weight:700;padding:40px 0;width:100%;';
                nr.textContent = 'No characters found.';
                document.querySelector('#tab-characters .series-grid-main').after(nr);
            }
            nr.style.display = (term && visible === 0) ? 'block' : 'none';
        }

        charInput.addEventListener('input', () => {
            const term = charInput.value.trim().toLowerCase();
            charClearBtn.classList.toggle('visible', term.length > 0);
            filterCharCards(term);
            if (term.length > 0) showCharSuggestions(term);
            else { closeCharSuggestions(); charCount.classList.remove('visible'); }
        });

        charInput.addEventListener('keydown', e => {
            const items = charSuggestBox.querySelectorAll('.suggestion-item');
            if (!charSuggestBox.classList.contains('open')) return;
            if (e.key === 'ArrowDown') { e.preventDefault(); setCharFocus(Math.min(charFocusIdx + 1, items.length - 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setCharFocus(Math.max(charFocusIdx - 1, 0)); }
            else if (e.key === 'Enter') { e.preventDefault(); if (charFocusIdx >= 0) items[charFocusIdx].dispatchEvent(new MouseEvent('mousedown')); }
            else if (e.key === 'Escape') { closeCharSuggestions(); charInput.blur(); }
        });

        charClearBtn.addEventListener('click', () => {
            charInput.value = '';
            charClearBtn.classList.remove('visible');
            charCount.classList.remove('visible');
            closeCharSuggestions();
            resetCharCards();
            charInput.focus();
        });

        document.addEventListener('click', e => {
            if (!e.target.closest('#tab-characters .search-wrapper')) closeCharSuggestions();
        });

        charInput.addEventListener('focus', () => {
            const term = charInput.value.trim().toLowerCase();
            if (term.length > 0) showCharSuggestions(term);
        });
    }

    // ================================================================
    //  SERIES SEARCH — Full Suggestions System
    // ================================================================
    const seriesInput      = document.getElementById('series-search');
    const suggestionBox    = document.getElementById('series-suggestions');
    const clearBtn         = document.getElementById('series-clear-btn');
    const resultsCount     = document.getElementById('series-results-count');

    // — Data catalog: must match the cards in #tab-series —
    const ANIME_CATALOG = [
        {
            name  : 'One Piece',
            type  : 'Anime',
            year  : '1999',
            thumb : 'images/one piece.webp',
            tab   : 'analysis'
        },
        {
            name  : 'Re:Zero',
            type  : 'Anime',
            year  : '2016',
            thumb : 'images/re zero.jpg',
            tab   : 'rezero-analysis'
        }
    ];

    if (seriesInput && suggestionBox) {

        let focusedIndex = -1;  // keyboard nav pointer

        /* ── helpers ─────────────────────────────────── */

        // Highlight matched substring inside text
        function highlight(text, term) {
            if (!term) return text;
            const re = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
            return text.replace(re, '<mark>$1</mark>');
        }

        // Navigate to an anime tab
        function goToAnime(tab) {
            const navItem = document.querySelector(`.nav-item[data-tab='${tab}']`);
            if (navItem) {
                navItem.click();
                window.scrollTo({ top: 0, behavior: 'instant' });
            }
            closeSuggestions();
            seriesInput.value = '';
            clearBtn.classList.remove('visible');
            resultsCount.classList.remove('visible');
            resetCards();
        }

        // Close the dropdown
        function closeSuggestions() {
            suggestionBox.classList.remove('open');
            focusedIndex = -1;
        }

        // Reset card visibility
        function resetCards() {
            document.querySelectorAll('#tab-series .anime-card').forEach(c => c.style.display = '');
            const nr = document.getElementById('series-no-results');
            if (nr) nr.style.display = 'none';
        }

        // Build & show the dropdown
        function showSuggestions(term) {
            const matches = ANIME_CATALOG.filter(a =>
                a.name.toLowerCase().includes(term) ||
                a.type.toLowerCase().includes(term) ||
                a.year.includes(term)
            );

            suggestionBox.innerHTML = '';
            focusedIndex = -1;

            if (matches.length === 0) {
                suggestionBox.innerHTML = `
                    <div class="suggestions-empty">
                        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5">
                            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                            <line x1="8" y1="11" x2="14" y2="11"/>
                        </svg>
                        No results for "<strong>${term}</strong>"
                    </div>`;
                suggestionBox.classList.add('open');
                return;
            }

            // Header label
            const label = document.createElement('div');
            label.className = 'suggestions-label';
            label.textContent = `${matches.length} result${matches.length > 1 ? 's' : ''}`;
            suggestionBox.appendChild(label);

            // Items
            matches.forEach((anime, i) => {
                const item = document.createElement('div');
                item.className = 'suggestion-item';
                item.setAttribute('role', 'option');
                item.dataset.index = i;
                item.innerHTML = `
                    <img class="suggestion-thumb" src="${anime.thumb}" alt="${anime.name}" loading="lazy">
                    <div class="suggestion-info">
                        <div class="suggestion-name">${highlight(anime.name, term)}</div>
                        <div class="suggestion-meta">
                            <span class="suggestion-type">${anime.type}</span>
                            <span class="suggestion-year">${anime.year}</span>
                        </div>
                    </div>
                    <svg class="suggestion-arrow" viewBox="0 0 24 24" width="18" height="18" fill="none"
                         stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"/>
                    </svg>`;

                item.addEventListener('mousedown', (e) => {
                    e.preventDefault();         // prevent blur before click
                    goToAnime(anime.tab);
                });
                item.addEventListener('mousemove', () => setFocus(i));

                suggestionBox.appendChild(item);
            });

            // Footer keyboard hints
            const footer = document.createElement('div');
            footer.className = 'suggestions-footer';
            footer.innerHTML = `
                <span class="kbd-hint"><span class="kbd">↑</span><span class="kbd">↓</span> navigate</span>
                <span class="kbd-hint"><span class="kbd">↵</span> select</span>
                <span class="kbd-hint"><span class="kbd">Esc</span> close</span>`;
            suggestionBox.appendChild(footer);

            suggestionBox.classList.add('open');
        }

        // Set keyboard focus highlight
        function setFocus(index) {
            const items = suggestionBox.querySelectorAll('.suggestion-item');
            items.forEach(it => it.classList.remove('focused'));
            if (index >= 0 && index < items.length) {
                items[index].classList.add('focused');
                items[index].scrollIntoView({ block: 'nearest' });
            }
            focusedIndex = index;
        }

        /* ── filter cards in the grid too ─────────────── */
        function filterCards(term) {
            const cards = document.querySelectorAll('#tab-series .anime-card');
            let visible = 0;
            cards.forEach(card => {
                const name = card.querySelector('.anime-name')?.textContent.toLowerCase() || '';
                const tag  = card.querySelector('.card-tag')?.textContent.toLowerCase()  || '';
                const show = name.includes(term) || tag.includes(term);
                card.style.display = show ? '' : 'none';
                if (show) visible++;
            });

            // Results count badge
            if (term) {
                resultsCount.textContent = visible;
                resultsCount.classList.add('visible');
            } else {
                resultsCount.classList.remove('visible');
            }

            // No-results row
            let nr = document.getElementById('series-no-results');
            if (!nr) {
                nr = document.createElement('p');
                nr.id = 'series-no-results';
                document.querySelector('#tab-series .series-grid-main').after(nr);
            }
            nr.style.display = (term && visible === 0) ? 'block' : 'none';
        }

        /* ── events ──────────────────────────────────── */

        seriesInput.addEventListener('input', () => {
            const term = seriesInput.value.trim().toLowerCase();
            clearBtn.classList.toggle('visible', term.length > 0);

            filterCards(term);

            if (term.length > 0) {
                showSuggestions(term);
            } else {
                closeSuggestions();
                resultsCount.classList.remove('visible');
            }
        });

        // Keyboard navigation
        seriesInput.addEventListener('keydown', (e) => {
            const items = suggestionBox.querySelectorAll('.suggestion-item');
            if (!suggestionBox.classList.contains('open')) return;

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setFocus(Math.min(focusedIndex + 1, items.length - 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setFocus(Math.max(focusedIndex - 1, 0));
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (focusedIndex >= 0 && focusedIndex < items.length) {
                    items[focusedIndex].dispatchEvent(new MouseEvent('mousedown'));
                }
            } else if (e.key === 'Escape') {
                closeSuggestions();
                seriesInput.blur();
            }
        });

        // Clear button
        clearBtn.addEventListener('click', () => {
            seriesInput.value = '';
            clearBtn.classList.remove('visible');
            resultsCount.classList.remove('visible');
            closeSuggestions();
            resetCards();
            seriesInput.focus();
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-wrapper')) {
                closeSuggestions();
            }
        });

        // Reopen on focus if there's a term
        seriesInput.addEventListener('focus', () => {
            const term = seriesInput.value.trim().toLowerCase();
            if (term.length > 0) showSuggestions(term);
        });
    }

    // Mouse Parallax removed for stable character display

    // Scroll Triggered Animations for Charts
    const observerOptions = {
        threshold: 0.2
    };

    const chartObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                chartObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    function observeCharts() {
        const charts = document.querySelectorAll('.s-bar');
        charts.forEach(chart => {
            chartObserver.observe(chart);
        });
    }

    // Initial observation
    observeCharts();

    // Re-observe when tabs change
    const tabNavItems = document.querySelectorAll('.nav-item');
    tabNavItems.forEach(item => {
        item.addEventListener('click', () => {
            setTimeout(observeCharts, 100);
        });
    });

    // Global tab switcher for cards
    window.switchTab = (tabName) => {
        const navItem = document.querySelector(`.nav-item[data-tab='${tabName}']`);
        if (navItem) {
            navItem.click();
        } else {
            // Fallback
            const targetContent = document.getElementById(`tab-${tabName}`);
            if (targetContent) {
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                targetContent.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'instant' });
            }
        }
    };

    // Premium Dynamic GIF Slideshow Player
    const HOME_GIFS = [
        { src: 'images/luffy-luffy-wano.gif', duration: 4200 },
        { src: 'images/manga-animation-shounen.gif', duration: 5000 },
        { src: 'images/re-zero-natsuki-subaru.gif', duration: 3200 },
        { src: 'images/rezero-subaru.gif', duration: 3800 },
        { src: 'images/sanji-sanji-el-thor.gif', duration: 4500 },
        { src: 'images/zoro-one-piece.gif', duration: 4000 }
    ];

    const mascotImg = document.querySelector('.mighty-mascot');
    if (mascotImg) {
        let gifQueue = [];
        let currentGifIndex = -1;
        let gifTimeout = null;

        function refillAndShuffleQueue() {
            // Fill queue with all indices [0, 1, 2, 3, 4, 5]
            let indices = HOME_GIFS.map((_, idx) => idx);
            
            // Fisher-Yates Shuffle algorithm
            for (let i = indices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [indices[i], indices[j]] = [indices[j], indices[i]];
            }

            // Ensure the first element of the new shuffle isn't the same as the last shown GIF
            if (indices[0] === currentGifIndex && indices.length > 1) {
                const swapIdx = Math.floor(Math.random() * (indices.length - 1)) + 1;
                [indices[0], indices[swapIdx]] = [indices[swapIdx], indices[0]];
            }

            gifQueue = indices;
        }

        function playNextGif() {
            // Refill and shuffle the queue if all GIFs have been shown
            if (gifQueue.length === 0) {
                refillAndShuffleQueue();
            }

            // Get the next GIF index from the shuffled queue
            const nextIndex = gifQueue.shift();
            currentGifIndex = nextIndex;
            const gif = HOME_GIFS[currentGifIndex];
            const uniqueSrc = gif.src + '?t=' + Date.now(); // Force browser to restart GIF at Frame 0

            // 1. Smoothly fade out and scale down the image
            mascotImg.style.opacity = '0';
            mascotImg.style.transform = 'scale(0.95)';

            // 2. Swapping src inside the preloading callback with dynamic cache buster
            setTimeout(() => {
                const tempImg = new Image();
                tempImg.onload = () => {
                    mascotImg.src = uniqueSrc;
                    
                    // 3. Smoothly fade back in and scale up to normal
                    setTimeout(() => {
                        mascotImg.style.opacity = '1';
                        mascotImg.style.transform = 'scale(1)';
                    }, 50);

                    // 4. Schedule the next GIF to play exactly after the current one finishes its duration
                    if (gifTimeout) clearTimeout(gifTimeout);
                    gifTimeout = setTimeout(playNextGif, gif.duration);
                };
                tempImg.src = uniqueSrc;
            }, 400); // Wait for the transition to finish
        }

        // Initialize slideshow
        playNextGif();
    }

    // ================================================================
    //  PREMIUM EMBEDDED PDF READER MODAL
    // ================================================================
    const pdfModal = document.getElementById('pdf-reader-modal');
    const pdfFrame = document.getElementById('pdf-reader-frame');
    const pdfTitle = document.getElementById('pdf-reader-title');
    const pdfCloseBtn = document.getElementById('pdf-reader-close');
    const pdfModalBody = document.getElementById('pdf-modal-body');
    const pdfBackdrop = pdfModal ? pdfModal.querySelector('.pdf-modal-backdrop') : null;

    if (pdfModal && pdfFrame && pdfTitle && pdfCloseBtn) {
        
        // Open PDF modal function
        function openPdf(pdfUrl, titleText) {
            // 1. Lock background scrolling
            document.body.classList.add('pdf-modal-open');
            
            // 2. Set title and loading states
            pdfTitle.textContent = titleText;
            pdfModalBody.classList.remove('loaded');
            pdfFrame.classList.remove('loaded');
            
            // 3. Open modal container with class
            pdfModal.classList.add('open');
            
            // 4. Load the PDF inside iframe
            pdfFrame.src = pdfUrl;
            
            // Trigger vibration feedback
            if (navigator.vibrate) navigator.vibrate(50);
        }

        // Close PDF modal function
        function closePdf() {
            pdfModal.classList.remove('open');
            document.body.classList.remove('pdf-modal-open');
            
            // Clear source after animation to prevent background audio or memory leak
            setTimeout(() => {
                pdfFrame.src = '';
                pdfFrame.classList.remove('loaded');
                pdfModalBody.classList.remove('loaded');
            }, 400);
            
            if (navigator.vibrate) navigator.vibrate(30);
        }

        // Handle iframe loaded event to hide spinner smoothly
        pdfFrame.addEventListener('load', () => {
            if (pdfFrame.src && !pdfFrame.src.endsWith('index.html')) {
                pdfModalBody.classList.add('loaded');
                pdfFrame.classList.add('loaded');
            }
        });

        // Add event listeners to all Chapter cards
        const chapterCards = document.querySelectorAll('.chapter-group-card');
        chapterCards.forEach(card => {
            const readBtn = card.querySelector('.chg-read-btn');
            const pdfUrl = card.getAttribute('data-pdf');
            const chTitle = card.querySelector('.chg-title')?.textContent || 'الفصل';
            const chLabel = card.querySelector('.chg-label')?.textContent || '';
            const fullTitle = `${chLabel} - ${chTitle}`;

            if (readBtn && pdfUrl) {
                readBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openPdf(pdfUrl, fullTitle);
                });
                
                // Clicking the entire card can also open the PDF for premium UX!
                card.style.cursor = 'pointer';
                card.addEventListener('click', (e) => {
                    // Prevent triggering twice if they click the button itself
                    if (e.target !== readBtn) {
                        openPdf(pdfUrl, fullTitle);
                    }
                });
            }
        });

        // Close button click listener
        pdfCloseBtn.addEventListener('click', closePdf);

        // Backdrop click listener to close
        if (pdfBackdrop) {
            pdfBackdrop.addEventListener('click', closePdf);
        }

        // Keyboard 'Escape' key listener to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && pdfModal.classList.contains('open')) {
                closePdf();
            }
        });
    }
});
