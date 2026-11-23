/**
 * TweakMod - High-Performance International & Typo-Tolerant Search Engine
 * Supports:
 * - Single-letter instant prefix/containment matching
 * - Full typo tolerance (Levenshtein & Damerau-Levenshtein edit distance)
 * - International normalization (diacritics, accents, NFKD, full-width characters)
 * - Acronyms & aliases (GTA, COD, MCPE, BGMI, etc.)
 * - Phonetic / sound-alike normalization (k/c, ph/f, double letters)
 * - Real-time zero-lag filtering across all catalog pages
 */

(function () {
  'use strict';

  // App aliases & synonyms dictionary for international gaming search
  const APP_ALIASES = {
    'roblox-mod-apk': ['roblox', 'rbx', 'roblx', 'robloks', 'blox', 'bloxfruits', 'adopt me'],
    'subway-surfers-mod-apk': ['subway surfers', 'subway', 'surfers', 'subwaysurfers', 'subway surf', 'subway surfer', 'sub', 'runner'],
    'minecraft-pe-mod-apk': ['minecraft pe', 'minecraft', 'mcpe', 'mc', 'pocket edition', 'mine craft', 'bedrock', 'craft'],
    'among-us-mod-apk': ['among us', 'among', 'impostor', 'imposter', 'crewmate', 'amongus', 'amng us', 'sus'],
    '8-ball-pool-mod-apk': ['8 ball pool', '8 ball', '8ball', 'pool', 'eight ball', 'billiards', 'snooker', 'miniclip'],
    'brawl-stars-mod-apk': ['brawl stars', 'brawl', 'nulls brawl', 'brawlstars', 'supercell', 'gem grab'],
    'fortnite-mobile-apk': ['fortnite mobile', 'fortnite', 'fort night', 'fortnt', 'battle royale', 'fnbr'],
    'gta-5-mobile-apk': ['gta 5 mobile', 'gta 5', 'gta v', 'gta', 'grand theft auto', 'grand theft auto 5', 'gtav', 'gta five'],
    'pubg-mobile-mod-apk': ['pubg mobile', 'pubg', 'pubgm', 'battlegrounds', 'bgmi', 'playerunknown'],
    'stumble-guys-mod-apk': ['stumble guys', 'stumble', 'stumbleguys', 'stumbel', 'fall guys', 'stumble guy'],
    'youtube-vanced-apk': ['youtube vanced', 'youtube', 'vanced', 'yt vanced', 'revanced', 'adblock youtube', 'youtub', 'yt'],
    'tiktok-plus-mod-apk': ['tiktok plus', 'tiktok', 'tik tok', 'tok', 'douyin', 'tt plus'],
    'tinder-gold-mod-apk': ['tinder gold', 'tinder', 'tindr', 'tinder plus', 'dating app'],
    'call-of-duty-mobile-mod-apk': ['call of duty mobile', 'call of duty', 'cod', 'codm', 'warzone', 'call of dutty', 'cal of duty', 'cod mobile'],
    'asphalt-9-legends-mod-apk': ['asphalt 9 legends', 'asphalt 9', 'asphalt', 'asfalt', 'asfalt 9', 'racing', 'gameloft'],
    'genshin-impact-mod-apk': ['genshin impact', 'genshin', 'genshn', 'genchin', 'mihoyo', 'hoyoverse', 'impact'],
    'survivor-io-mod-apk': ['survivor.io', 'survivor io', 'survivorio', 'survivor', 'habby', 'survivr'],
    'wuthering-waves-mod-apk': ['wuthering waves', 'wuthering', 'wuwa', 'kuro games', 'wutherng'],
    'carx-street-mod-apk': ['carx street', 'carx', 'car x', 'car x street', 'drift', 'street racing'],
    'candy-crush-saga-mod-apk': ['candy crush saga', 'candy crush', 'kandy crush', 'candycrush', 'saga', 'king crush']
  };

  /**
   * International string normalization:
   * 1. NFKD decomposition to separate accents from base characters
   * 2. Strip combining diacritical marks (\u0300-\u036f)
   * 3. Normalize full-width characters (e.g. ａ-ｚ, ０-９)
   * 4. Convert to lowercase
   * 5. Replace non-alphanumeric separators with spaces
   */
  function normalizeText(str) {
    if (!str) return '';
    return str
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Phonetic / sound-alike reduction for forgiving misspelling checks
   */
  function phoneticKey(str) {
    return normalizeText(str)
      .replace(/ph/g, 'f')
      .replace(/k/g, 'c')
      .replace(/q/g, 'c')
      .replace(/z/g, 's')
      .replace(/w/g, 'v')
      .replace(/([a-z])\1+/g, '$1'); // collapse consecutive identical letters
  }

  /**
   * Damerau-Levenshtein distance (accounts for insertions, deletions, substitutions, and adjacent transpositions)
   */
  function damerauLevenshtein(a, b) {
    const la = a.length;
    const lb = b.length;
    if (la === 0) return lb;
    if (lb === 0) return la;

    const d = [];
    for (let i = 0; i <= la; i++) {
      d[i] = [i];
    }
    for (let j = 0; j <= lb; j++) {
      d[0][j] = j;
    }

    for (let i = 1; i <= la; i++) {
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(
          d[i - 1][j] + 1,      // deletion
          d[i][j - 1] + 1,      // insertion
          d[i - 1][j - 1] + cost // substitution
        );

        // Transposition
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[la][lb];
  }

  /**
   * Check if query is a subsequence of target string (e.g., 'codm' in 'call of duty mobile')
   */
  function isSubsequence(sub, str) {
    let subIdx = 0;
    for (let i = 0; i < str.length && subIdx < sub.length; i++) {
      if (str[i] === sub[subIdx]) {
        subIdx++;
      }
    }
    return subIdx === sub.length;
  }

  /**
   * Multi-criteria matching & scoring function
   * Returns score > 0 if matched; higher score = better match.
   */
  function scoreMatch(queryRaw, appTitleRaw, pNameRaw) {
    const query = normalizeText(queryRaw);
    if (!query) return 100;

    const appTitle = normalizeText(appTitleRaw);
    const pName = pNameRaw || '';
    const aliases = APP_ALIASES[pName] || [];
    const allSearchable = [appTitle, ...aliases.map(normalizeText)];

    const qLen = query.length;

    // --- 1. SINGLE LETTER / SHORT PREFIX (Exact instant international measure) ---
    if (qLen === 1) {
      for (const text of allSearchable) {
        // Starts with letter
        if (text.startsWith(query)) return 100;
        // Any word in text starts with letter
        const words = text.split(' ');
        for (const w of words) {
          if (w.startsWith(query)) return 95;
        }
        // Substring contains letter
        if (text.includes(query)) return 50;
      }
      return 0;
    }

    // --- 2. EXACT MATCH OR SUBSTRING MATCH ---
    for (const text of allSearchable) {
      if (text === query) return 100;
      if (text.startsWith(query)) return 90;
      if (text.includes(query)) return 80;
    }

    // --- 3. WORD-LEVEL PREFIX & SUBSTRING MATCH ---
    const qWords = query.split(' ').filter(Boolean);
    for (const text of allSearchable) {
      const tWords = text.split(' ').filter(Boolean);
      let matchedWords = 0;
      for (const qw of qWords) {
        if (tWords.some(tw => tw.startsWith(qw) || tw.includes(qw))) {
          matchedWords++;
        }
      }
      if (matchedWords === qWords.length && qWords.length > 0) {
        return 75;
      }
    }

    // --- 4. SUBSEQUENCE & ACRONYM MATCH (e.g., COD, GTA, MCPE) ---
    // Acronym check: first letters of each word
    const titleInitials = appTitle.split(' ').map(w => w[0]).join('');
    if (titleInitials.startsWith(query) || titleInitials === query) {
      return 85;
    }
    for (const text of allSearchable) {
      const compactText = text.replace(/\s+/g, '');
      const compactQuery = query.replace(/\s+/g, '');
      if (compactText.includes(compactQuery)) return 78;
      if (compactQuery.length >= 2 && isSubsequence(compactQuery, compactText)) {
        return 60;
      }
    }

    // --- 5. PHONETIC / SOUND-ALIKE NORMALIZATION MATCH ---
    const qPhonetic = phoneticKey(query);
    for (const text of allSearchable) {
      const tPhonetic = phoneticKey(text);
      if (tPhonetic === qPhonetic) return 70;
      if (tPhonetic.startsWith(qPhonetic)) return 65;
      if (tPhonetic.includes(qPhonetic)) return 60;
    }

    // --- 6. FUZZY & TYPO TOLERANCE (Damerau-Levenshtein) ---
    // Calculate allowable edit distance based on query length:
    // 2-4 chars: 1 typo allowed
    // 5-8 chars: 2 typos allowed
    // 9+ chars: 3 typos allowed
    let maxAllowedDist = 1;
    if (qLen >= 9) maxAllowedDist = 3;
    else if (qLen >= 5) maxAllowedDist = 2;

    for (const text of allSearchable) {
      // Direct whole text comparison
      const dist = damerauLevenshtein(query, text);
      if (dist <= maxAllowedDist) {
        return 50 - dist * 5;
      }

      // Word-by-word comparison for multi-word titles
      const tWords = text.split(' ').filter(Boolean);
      for (const tw of tWords) {
        const wDist = damerauLevenshtein(query, tw);
        const wAllowed = tw.length >= 8 ? 3 : (tw.length >= 4 ? 2 : 1);
        if (wDist <= Math.min(maxAllowedDist, wAllowed)) {
          return 45 - wDist * 5;
        }
      }

      // Sliding window of words for multi-word queries
      if (qWords.length > 1 && tWords.length >= qWords.length) {
        for (let i = 0; i <= tWords.length - qWords.length; i++) {
          const windowPhrase = tWords.slice(i, i + qWords.length).join(' ');
          const phraseDist = damerauLevenshtein(query, windowPhrase);
          if (phraseDist <= maxAllowedDist) {
            return 48 - phraseDist * 5;
          }
        }
      }
    }

    return 0; // No match
  }

  /**
   * Initialize search functionality on DOM ready
   */
  function initSearch() {
    const searchInput = document.getElementById('search-input');
    const searchForm = document.getElementById('search-form');
    const cards = Array.from(document.querySelectorAll('.app-element-row'));
    const emptyState = document.getElementById('empty-state');
    const searchInfoText = document.querySelector('.search-info-text');

    if (!searchInput || cards.length === 0) return;

    // Cache original info text
    const defaultInfoText = searchInfoText ? searchInfoText.textContent.trim() : '';

    // Cache app card metadata for instant synchronous filtering
    const cardData = cards.map(card => {
      const titleEl = card.querySelector('.aer-title');
      const title = titleEl ? titleEl.textContent.trim() : '';
      const pName = card.getAttribute('data-p-name') || '';
      return { card, title, pName };
    });

    /**
     * Perform the search filter
     */
    function executeFilter() {
      const query = searchInput.value;
      const clean = query.trim();

      if (!clean) {
        // Reset all cards to visible
        cardData.forEach(item => {
          item.card.style.display = '';
        });
        if (emptyState) emptyState.hidden = true;
        if (searchInfoText) searchInfoText.textContent = defaultInfoText;
        return;
      }

      let matchCount = 0;
      const scoredItems = [];

      cardData.forEach(item => {
        const score = scoreMatch(clean, item.title, item.pName);
        if (score > 0) {
          scoredItems.push({ item, score });
          item.card.style.display = '';
          matchCount++;
        } else {
          item.card.style.display = 'none';
        }
      });

      // Update empty state
      if (emptyState) {
        emptyState.hidden = matchCount > 0;
        if (matchCount === 0) {
          emptyState.innerHTML = `No apps found matching "<strong>${escapeHtml(clean)}</strong>". Try another keyword, acronym (e.g. GTA, COD), or genre.`;
        }
      }

      // Update info text punctually
      if (searchInfoText) {
        if (matchCount > 0) {
          searchInfoText.textContent = `Showing ${matchCount} of ${cardData.length} verified packages matching "${clean}"`;
        } else {
          searchInfoText.textContent = `0 results for "${clean}" - check spelling or try common titles`;
        }
      }
    }

    function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

    // Event listeners: input, keyup, search, change
    searchInput.addEventListener('input', executeFilter);
    searchInput.addEventListener('keyup', (e) => {
      if (e.key === 'Escape') {
        searchInput.value = '';
        executeFilter();
        searchInput.blur();
      }
    });
    searchInput.addEventListener('search', executeFilter); // handles clear button in search inputs

    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        executeFilter();
      });
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initSearch);
    } else {
      initSearch();
    }
  }

  // Export for testing or module environments
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { scoreMatch, normalizeText, damerauLevenshtein, phoneticKey };
  }
})();
