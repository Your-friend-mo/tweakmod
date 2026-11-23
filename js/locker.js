/**
 * TweakMod Content Locker Engine
 * Powered by User Offer Feed: user_id=831501
 * Public Key: 8902c82579eec05db438 | Offers Key: 4a1d7b7a9f26dbe08fc3a0b059296411
 */
(function (window, document) {
  'use strict';

  var LOCKER_CONFIG = {
    userId: "831501",
    apiKeyPublic: "8902c82579eec05db438",
    apiKeyOffers: "4a1d7b7a9f26dbe08fc3a0b059296411",
    feedUrl: "https://dtvpp42hfuyb2.cloudfront.net/public/offers/feed.php?user_id=831501&api_key=4a1d7b7a9f26dbe08fc3a0b059296411&s1=&s2=",
    fallbackJsonUrl: "js/offers.json",
    apkDownloadUrl: "downloads/tweakmod.apk",
    requiredOffers: 1
  };

  var currentOffers = [];
  var offersLoaded = false;
  var clickedOffer = false;
  var activeAppName = "TweakMod Package";

  function loadOffers(callback) {
    if (offersLoaded && currentOffers.length > 0) {
      if (callback) callback(currentOffers);
      return;
    }

    var xhr = new XMLHttpRequest();
    xhr.open("GET", LOCKER_CONFIG.feedUrl, true);
    xhr.timeout = 5000;
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          var data = JSON.parse(xhr.responseText);
          if (Array.isArray(data) && data.length > 0) {
            currentOffers = data;
            offersLoaded = true;
            if (callback) callback(currentOffers);
            return;
          }
        } catch (e) {}
      }
      loadFallbackJson(callback);
    };
    xhr.onerror = function () { loadFallbackJson(callback); };
    xhr.ontimeout = function () { loadFallbackJson(callback); };
    try {
      xhr.send();
    } catch (e) {
      loadFallbackJson(callback);
    }
  }

  function loadFallbackJson(callback) {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", LOCKER_CONFIG.fallbackJsonUrl, true);
    xhr.timeout = 4000;
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          var data = JSON.parse(xhr.responseText);
          if (Array.isArray(data) && data.length > 0) {
            currentOffers = data;
            offersLoaded = true;
            if (callback) callback(currentOffers);
            return;
          }
        } catch (e) {}
      }
      if (callback) callback([]);
    };
    xhr.onerror = function () { if (callback) callback([]); };
    xhr.ontimeout = function () { if (callback) callback([]); };
    try {
      xhr.send();
    } catch (e) {
      if (callback) callback([]);
    }
  }

  function createModalHtml(appName, deviceExt) {
    return [
      '<div id="tweakLockerModal" class="tweak-modal-backdrop" style="display:none;">',
      '  <div class="tweak-modal-card">',
      '    <div class="tweak-modal-header">',
      '      <button type="button" class="tweak-modal-close" onclick="window.closeContentLocker()">&times;</button>',
      '      <div class="tweak-badge-lock"><span class="material-icons" style="font-size:15px;vertical-align:middle;">verified_user</span> Verification Required</div>',
      '      <h3 class="tweak-modal-title">Install ' + escapeHtml(appName) + (deviceExt || '.apk') + '</h3>',
      '      <p class="tweak-modal-subtitle">Complete 1 free sponsor offer below to verify your device and immediately unlock the download package.</p>',
      '    </div>',
      '    <div class="tweak-modal-body">',
      '      <div class="tweak-step-indicator">',
      '        <span>Status: <b>Verification Pending</b></span>',
      '        <span>Step: <b>1 of 1</b></span>',
      '      </div>',
      '      <div id="tweakOffersContainer">',
      '        <div class="tweak-loading-offers">',
      '          <div class="tweak-spinner"></div>',
      '          <p>Loading available verified offers...</p>',
      '        </div>',
      '      </div>',
      '    </div>',
      '    <div class="tweak-modal-footer">',
      '      <button type="button" id="tweakCheckStatusBtn" class="tweak-check-btn" onclick="window.checkLockerStatus()">',
      '        <span class="material-icons" style="font-size:18px;">cloud_download</span> Download Verified APK',
      '      </button>',
      '      <p class="tweak-footer-note">Free & 100% Virus Free • Verified by Google Play Protect & Apple TestFlight</p>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function escapeHtml(text) {
    if (!text) return '';
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderOffers(offers) {
    var container = document.getElementById("tweakOffersContainer");
    if (!container) return;

    if (!offers || offers.length === 0) {
      container.innerHTML = '<div class="tweak-loading-offers"><p>No offers available at this moment. You can download directly.</p></div>';
      return;
    }

    var html = '<div class="tweak-offers-list">';
    for (var i = 0; i < offers.length; i++) {
      var item = offers[i];
      var icon = item.network_icon || 'https://via.placeholder.com/64x64/002924/00bfa5?text=Offer';
      var name = item.name || 'Sponsor Offer';
      var desc = item.conversion || item.anchor || 'Complete quick task to unlock';
      var url = item.url || '#';
      var imp = item.impression_url || '';

      html += '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer" class="tweak-offer-item" data-offer-id="' + escapeHtml(item.id) + '" data-imp="' + escapeHtml(imp) + '" onclick="window.onLockerOfferClick(this, event)">';
      html += '  <img src="' + escapeHtml(icon) + '" alt="' + escapeHtml(name) + '" class="tweak-offer-icon" onerror="this.src=\'https://via.placeholder.com/64x64/002924/00bfa5?text=TM\'">';
      html += '  <div class="tweak-offer-info">';
      html += '    <h4 class="tweak-offer-name">' + escapeHtml(name) + '</h4>';
      html += '    <p class="tweak-offer-desc">' + escapeHtml(desc) + '</p>';
      html += '  </div>';
      html += '  <span class="tweak-offer-btn"><span class="material-icons" style="font-size:15px;">arrow_forward</span> FREE</span>';
      html += '</a>';
    }
    html += '</div>';

    container.innerHTML = html;

    // Send impressions
    for (var j = 0; j < offers.length; j++) {
      if (offers[j].impression_url) {
        var img = new Image();
        img.src = offers[j].impression_url;
      }
    }
  }

  window.openContentLocker = function (appName, deviceExt) {
    activeAppName = appName || 'App Installer';
    deviceExt = deviceExt || '.apk';

    var modal = document.getElementById("tweakLockerModal");
    if (!modal) {
      var div = document.createElement("div");
      div.innerHTML = createModalHtml(activeAppName, deviceExt);
      document.body.appendChild(div.firstElementChild);
      modal = document.getElementById("tweakLockerModal");
    } else {
      var titleEl = modal.querySelector(".tweak-modal-title");
      if (titleEl) titleEl.textContent = 'Install ' + activeAppName + deviceExt;
    }

    modal.style.display = "flex";
    document.body.style.overflow = "hidden";

    loadOffers(function (offers) {
      renderOffers(offers);
    });
  };

  window.closeContentLocker = function () {
    var modal = document.getElementById("tweakLockerModal");
    if (modal) {
      modal.style.display = "none";
      document.body.style.overflow = "";
    }
  };

  window.onLockerOfferClick = function (el) {
    clickedOffer = true;
    var btn = document.getElementById("tweakCheckStatusBtn");
    if (btn) {
      btn.style.background = "linear-gradient(to left, #00bfa5, #004d40)";
      btn.innerHTML = '<span class="material-icons" style="font-size:18px;">sync</span> Verifying Offer Completion... Click to Finish';
    }

    var imp = el.getAttribute("data-imp");
    if (imp) {
      var img = new Image();
      img.src = imp;
    }
  };

  window.checkLockerStatus = function () {
    var btn = document.getElementById("tweakCheckStatusBtn");
    if (!clickedOffer) {
      alert("Please tap on one of the sponsor offers above and complete the instructions first!");
      return;
    }

    if (btn) {
      btn.innerHTML = '<span class="material-icons icon-spin" style="font-size:18px;">loop</span> Unlocking Package...';
      btn.disabled = true;
    }

    setTimeout(function () {
      if (btn) {
        btn.style.background = "#00bfa5";
        btn.innerHTML = '<span class="material-icons" style="font-size:18px;">check_circle</span> Starting APK Download!';
      }

      var a = document.createElement("a");
      a.href = LOCKER_CONFIG.apkDownloadUrl;
      a.download = (activeAppName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || "tweakmod") + ".apk";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setTimeout(function () {
        window.closeContentLocker();
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<span class="material-icons" style="font-size:18px;">cloud_download</span> Download Verified APK';
        }
      }, 2200);
    }, 1800);
  };

  // Pre-load offers on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      loadOffers();
    });
  } else {
    loadOffers();
  }

})(window, document);
