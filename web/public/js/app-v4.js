(function() {
  var currentTheme = localStorage.getItem('mc-tiers-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  
  function updateThemeIcon(theme) {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    var icon = btn.querySelector('img');
    if (!icon) return;
    
    if (theme === 'dark') {
      icon.src = '/icon/sun.svg';
      btn.title = 'Light mode';
    } else {
      icon.src = '/icon/moon.svg';
      btn.title = 'Dark mode';
    }
  }
  
  window.toggleTheme = function() {
    if (currentTheme === 'dark') {
      currentTheme = 'light';
    } else {
      currentTheme = 'dark';
    }
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('mc-tiers-theme', currentTheme);
    updateThemeIcon(currentTheme);
  };

  if (document.readyState === 'complete') {
    updateThemeIcon(currentTheme);
  } else {
    window.addEventListener('load', function() {
      updateThemeIcon(currentTheme);
    });
  }
})();

(function() {
  var translations = {
    en: {
      "home": "HOME", "rankings": "RANKINGS", "api_docs": "API DOCS", "discord": "DISCORD",
      "search_placeholder": "Search player...",
      "overall_rankings": "Overall Rankings",
      "overall_subtitle": "Top players ranked by combined tier points across all modes",
      "rank": "#", "player": "Player", "region": "Region", "score": "Score", "top_tiers": "Top Tiers",
      "no_players": "No players found", "tier": "Tier", "players_count": "players", "no_players_tier": "No players",
      "footer_text": "© 2026 MC Tiers. Not affiliated with Mojang or Microsoft.",
      "pts": "pts", "no_tier": "No tier", "overall_score": "Overall Score", "overall_rank": "Overall Rank",
      "switch_theme": "Switch theme", "switch_language": "Switch language",
      "overall": "Overall", "vanilla": "Vanilla", "uhc": "UHC", "pot": "Pot",
      "nethop": "NetHop", "smp": "SMP", "sword": "Sword", "axe": "Axe", "mace": "Mace",
      "view_rankings": "View Rankings", "join_discord": "Join Discord",
      "game_modes": "Game Modes", "choose_mode": "Choose a mode to view player rankings",
      "hero_description": "The ultimate Minecraft PvP tier list.",
      "name_mc_profile": "NameMC Profile",
      "back_to_home": "← Back to Home",
      "page_not_found": "Page not found"
    },
    vi: {
      "home": "TRANG CHỦ", "rankings": "XẾP HẠNG", "api_docs": "TÀI LIỆU API", "discord": "DISCORD",
      "search_placeholder": "Tìm kiếm người chơi...",
      "overall_rankings": "Bảng Xếp Hạng Tổng",
      "overall_subtitle": "Người chơi hàng đầu được xếp hạng theo tổng điểm tier tất cả chế độ",
      "rank": "#", "player": "Người chơi", "region": "Khu vực", "score": "Điểm", "top_tiers": "Tier hàng đầu",
      "no_players": "Không tìm thấy người chơi", "tier": "Hạng", "players_count": "người chơi", "no_players_tier": "Không có người chơi",
      "footer_text": "© 2026 MC Tiers. Không liên kết với Mojang hoặc Microsoft.",
      "pts": "điểm", "no_tier": "Chưa có tier", "overall_score": "Tổng điểm", "overall_rank": "Hạng tổng",
      "switch_theme": "Đổi giao diện", "switch_language": "Đổi ngôn ngữ",
      "overall": "Tổng Quan", "vanilla": "Vanilla", "uhc": "UHC", "pot": "Pot",
      "nethop": "NethOP", "smp": "SMP", "sword": "Sword", "axe": "Axe", "mace": "Mace",
      "view_rankings": "Xem Bảng Xếp Hạng", "join_discord": "Tham gia Discord",
      "game_modes": "Chế Độ Chơi", "choose_mode": "Chọn chế độ để xem bảng xếp hạng",
      "hero_description": "Bảng xếp hạng Minecraft PvP đỉnh cao.",
      "name_mc_profile": "Hồ sơ NameMC",
      "back_to_home": "← Quay về Trang chủ",
      "page_not_found": "Không tìm thấy trang"
    }
  };
  
  var currentLang = 'vi';
  var currentTranslations = translations[currentLang];
  window.translations = currentTranslations;
  
  function applyTranslations() {
    var all = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var key = el.getAttribute('data-i18n');
      if (currentTranslations[key]) {
        el.textContent = currentTranslations[key];
      }
    }
    
    var placeholders = document.querySelectorAll('[data-i18n-placeholder]');
    for (var j = 0; j < placeholders.length; j++) {
      var el2 = placeholders[j];
      var key2 = el2.getAttribute('data-i18n-placeholder');
      if (currentTranslations[key2]) {
        el2.placeholder = currentTranslations[key2];
      }
    }
    
    var titles = document.querySelectorAll('[data-i18n-title]');
    for (var k = 0; k < titles.length; k++) {
      var el3 = titles[k];
      var key3 = el3.getAttribute('data-i18n-title');
      if (currentTranslations[key3]) {
        el3.title = currentTranslations[key3];
      }
    }
  }
  
  if (document.readyState === 'complete') {
    applyTranslations();
  } else {
    window.addEventListener('load', applyTranslations);
  }
})();

window.addEventListener('load', function() {
  var container = document.createElement('div');
  container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0;overflow:hidden;';
  document.body.appendChild(container);
  
  for (var i = 0; i < 30; i++) {
    var p = document.createElement('div');
    var size = Math.random() * 4 + 2;
    p.style.cssText = 'position:absolute;width:' + size + 'px;height:' + size + 'px;background:rgba(255,255,255,' + (Math.random() * 0.2 + 0.05) + ');border-radius:50%;left:' + Math.random() * 100 + '%;top:' + Math.random() * 100 + '%;animation:floatP ' + (Math.random() * 10 + 10) + 's linear infinite;animation-delay:-' + (Math.random() * 10) + 's;';
    container.appendChild(p);
  }
  
  var style = document.createElement('style');
  style.textContent = '@keyframes floatP{0%{transform:translateY(0) translateX(0) scale(1);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateY(-100vh) translateX(50px) scale(0.5);opacity:0}}';
  document.head.appendChild(style);
});

window.addEventListener('load', function() {

  if (typeof AOS !== 'undefined') {
    AOS.init({
      once: true,
      offset: 50,
    });
  }

  window.currentTfStep = 0;
  window.tfSlides = document.querySelectorAll('.tf-slide');
  window.tfSegments = document.querySelectorAll('.tf-progress-segment');
  
  window.goToStep = function(index) {
    if (!tfSlides || tfSlides.length === 0) return;
    tfSlides[currentTfStep].classList.remove('active');
    tfSegments[currentTfStep].classList.remove('active');
    currentTfStep = index;
    tfSlides[currentTfStep].classList.add('active');
    tfSegments[currentTfStep].classList.add('active');
    document.getElementById('tf-current-step').innerText = currentTfStep + 1;
  };
  
  if (tfSlides && tfSlides.length > 0) {
    setInterval(function() {
      var next = (currentTfStep + 1) % tfSlides.length;
      goToStep(next);
    }, 4000);
  }

  var counters = document.querySelectorAll('.count-up');
  var speed = 200;
  
  var observer = new IntersectionObserver(function(entries, obs) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        var counter = entry.target;
        var target = +counter.getAttribute('data-target');
        var count = 0;
        var inc = target / speed;
        
        var updateCount = function() {
          count += inc;
          if (count < target) {
            counter.innerText = Math.ceil(count).toLocaleString('vi-VN');
            requestAnimationFrame(updateCount);
          } else {
            counter.innerText = target.toLocaleString('vi-VN');
          }
        };
        updateCount();
        obs.unobserve(counter);
      }
    });
  }, { threshold: 0.5 });
  
  counters.forEach(function(counter) {
    observer.observe(counter);
  });

  var searchInput = document.getElementById('searchInput');
  var searchResults = document.getElementById('searchResults');
  
  if (searchInput) {
    var searchTimeout;
    searchInput.addEventListener('input', function() {
      clearTimeout(searchTimeout);
      var query = this.value.trim();
      if (query.length < 2) {
        searchResults.classList.remove('active');
        return;
      }
      searchTimeout = setTimeout(async function() {
        try {
          var res = await fetch('/api/search?q=' + encodeURIComponent(query));
          var data = await res.json();
          if (data.success && data.results.length > 0) {
            searchResults.innerHTML = data.results.map(function(p) {
              return '<div class="search-result-item" onclick="showPlayerPopup(\'' + p.username + '\');searchResults.classList.remove(\'active\');"><img src="https://render.crafty.gg/3d/bust/' + p.username + '" class="search-result-skin" onerror="this.src=\'https://render.crafty.gg/3d/bust/Steve\'"><span class="search-result-name">' + p.username + '</span></div>';
            }).join('');
            searchResults.classList.add('active');
          } else {
            searchResults.innerHTML = '<div class="search-result-item" style="color:var(--text-muted)">No players found</div>';
            searchResults.classList.add('active');
          }
        } catch(err) {}
      }, 300);
    });
    
    document.addEventListener('click', function(e) {
      if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
        searchResults.classList.remove('active');
      }
    });
    
    searchInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && this.value.trim()) {
        showPlayerPopup(this.value.trim());
        searchResults.classList.remove('active');
      }
    });
  }
});

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, function(c) {
    return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c];
  });
}

window.copyPlayerName = function(username, btn) {
  navigator.clipboard.writeText(username).then(function() {
    flashCopyFeedback(btn);
  }).catch(function() {});
};

window.copyPlayerLink = function(username, btn) {
  var url = window.location.origin + '/player/' + encodeURIComponent(username);
  navigator.clipboard.writeText(url).then(function() {
    flashCopyFeedback(btn);
  }).catch(function() {});
};

function flashCopyFeedback(btn) {
  if (!btn) return;
  var original = btn.getAttribute('data-original-title') || btn.title;
  btn.setAttribute('data-original-title', original);
  btn.title = 'Copied!';
  btn.classList.add('copy-success');
  setTimeout(function() {
    btn.classList.remove('copy-success');
    btn.title = original;
  }, 1500);
}

window.showPlayerPopup = async function(username) {
  var popup = document.getElementById('playerPopup');
  var content = document.getElementById('popupContent');
  if (!popup || !content) return;

  popup.classList.add('active');
  document.body.classList.add('popup-active');
  content.innerHTML = '<div style="text-align:center;padding:40px;">Loading...</div>';

  try {
    var res = await fetch('/api/player/' + encodeURIComponent(username));
    var data = await res.json();

    if (data.success) {
      var p = data.player;
      var t = window.translations || {};
      var modes = ['sword','axe','nethop','pot','smp','uhc','vanilla','mace'];
      
      function getTitle(points, rankIndex) {
        if (points < 10) return { name: 'Rookie', color: '#a0a5b0', icon: 'https://mctiers.com/titles/rookie.svg' };
        var rank = rankIndex + 1;
        if (rank === 1) return { name: 'Combat Grandmaster', color: '#feca57', icon: 'https://mctiers.com/titles/combat_grandmaster.webp' };
        if (rank >= 2 && rank <= 5) return { name: 'Combat Master', color: '#feca57', icon: 'https://mctiers.com/titles/combat_master.webp' };
        if (rank >= 6 && rank <= 56) return { name: 'Combat Ace', color: '#ff6b6b', icon: 'https://mctiers.com/titles/combat_ace.webp' };
        return { name: 'Combat Specialist', color: '#48dbfb', icon: 'https://mctiers.com/titles/combat_specialist.svg' };
      }
      
      var tInfo = getTitle(p.overallScore, p.overallRank ? p.overallRank - 1 : 999);
      
      var safeName = escapeHtml(p.username);
      
      var tierItems = '';
      for (var i = 0; i < modes.length; i++) {
        var m = modes[i];
        var tier = p.tiers && p.tiers[m] ? p.tiers[m] : null;
        var tierClass = tier ? tier.toLowerCase().replace(/[^a-z0-9]/g, '') : 'none';
        if (tier) {
          tierItems += '<div class="mc-tier-item"><div class="mc-tier-circle"><img src="/icon/' + m + '.svg" class="tier-icon-img"></div><span class="mc-tier-label mc-' + tierClass + '">' + tier + '</span></div>';
        }
      }

      var rankBg = 'https://mctiers.com/placements/other.svg';
      if (p.overallRank === 1) rankBg = 'https://mctiers.com/placements/1-shimmer.svg';
      else if (p.overallRank === 2) rankBg = 'https://mctiers.com/placements/2-shimmer.svg';
      else if (p.overallRank === 3) rankBg = 'https://mctiers.com/placements/3-shimmer.svg';

      var titleIconHtml = '<img src="' + tInfo.icon + '" style="width:16px; height:16px; object-fit:contain; margin-right:6px;">';

      content.innerHTML =
        '<div class="popup-header-v3">' +
          '<div class="popup-avatar-ring" style="border-color: ' + tInfo.color + '"><img src="https://render.crafty.gg/3d/bust/' + encodeURIComponent(p.username) + '" onerror="this.src=\'https://render.crafty.gg/3d/bust/Steve\'"></div>' +
          '<div class="popup-player-name-gradient">' + safeName + '</div>' +
          '<div class="popup-title-badge" style="color: ' + tInfo.color + '; background: ' + tInfo.color + '22;">' + titleIconHtml + tInfo.name + '</div>' +
          '<div class="popup-region-text">ASIA</div>' +
          '<a href="https://namemc.com/profile/' + safeName + '" target="_blank" class="popup-namemc-btn"><img src="https://namemc.com/favicon.ico" style="width:14px; margin-right:6px; border-radius:2px;"> NameMC <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:12px; margin-left:4px;"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg></a>' +
        '</div>' +
        
        '<div class="popup-section">' +
          '<div class="popup-section-title">POSITION</div>' +
          '<div class="popup-position-box">' +
            '<div class="popup-position-rank" style="background-image: url(\'' + rankBg + '\');">' + (p.overallRank || '-') + '.</div>' +
            '<div class="popup-position-details">' +
              '<svg viewBox="0 0 24 24" fill="' + tInfo.color + '" style="width:20px; height:20px; margin-right:8px;"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>' +
              '<span class="popup-position-overall">OVERALL</span>' +
              '<span class="popup-position-pts">(' + p.overallScore + ' points)</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="popup-section">' +
          '<div class="popup-section-title">TIERS</div>' +
          '<div class="mc-tier-box">' +
            (tierItems || '<div style="color:var(--text-muted); font-size:0.8rem;">No tiers achieved yet.</div>') +
          '</div>' +
        '</div>';

    } else {
      content.innerHTML = '<div style="text-align:center;padding:40px;">Player not found</div>';
    }
  } catch(err) {
    content.innerHTML = '<div style="text-align:center;padding:40px;">Error loading data</div>';
  }
};

window.closePlayerPopup = function() {
  var popup = document.getElementById('playerPopup');
  if (popup) popup.classList.remove('active');
  document.body.classList.remove('popup-active');
};

document.addEventListener('click', function(e) {
  if (e.target === document.getElementById('playerPopup')) {
    closePlayerPopup();
  }
});

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closePlayerPopup();
  }
});

window.toggleFaq = function(button) {
  var faqItem = button.parentElement;
  var content = faqItem.querySelector('.faq-content');
  var isActive = faqItem.classList.contains('active');

  var allItems = document.querySelectorAll('.faq-item');
  allItems.forEach(function(item) {
    item.classList.remove('active');
    item.querySelector('.faq-content').style.maxHeight = null;
  });

  if (!isActive) {
    faqItem.classList.add('active');
    content.style.maxHeight = content.scrollHeight + "px";
  }
};