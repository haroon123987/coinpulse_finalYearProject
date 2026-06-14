// ===== API URL =====
const API_URL = 'http://localhost:5000/api';

// ===== FETCH ALL NEWS =====
async function fetchNews() {
  try {
    // Fetch both local and external news
    const [localRes, externalRes] = await Promise.all([
      fetch(`${API_URL}/news`),
      fetch(`${API_URL}/external-news`)
    ]);

    const localNews = await localRes.json();
    const externalNews = await externalRes.json();

    // Combine both
    const allNews = [...localNews, ...externalNews];
    displayNews(allNews);
  } catch (error) {
    document.getElementById('news-container').innerHTML = 
      '<p class="no-news">Failed to load news. Please try again.</p>';
  }
}

// ===== DISPLAY NEWS =====
function displayNews(newsArray) {
  const container = document.getElementById('news-container');

  if (newsArray.length === 0) {
    container.innerHTML = '<p class="no-news">No news found.</p>';
    return;
  }

  container.innerHTML = newsArray.map(news => {
    // Check if local or external news
    const isExternal = news.url ? true : false;
    const link = isExternal 
      ? news.url 
      : `pages/article.html?id=${news._id}`;
    const target = isExternal ? '_blank' : '_self';

    return `
      <div class="news-card" onclick="window.open('${link}', '${target}')">
        <div class="news-img">
          <img src="${news.image || 'https://via.placeholder.com/100x75?text=News'}" 
               alt="${news.title}">
        </div>
        <div class="news-content">
          <span class="news-tag">${news.category || 'Crypto'}</span>
          <div class="news-title">${news.title}</div>
          <div class="news-meta">
            ${news.source ? news.source + ' · ' : ''}
            ${news.publishedAt ? timeAgo(news.publishedAt) : timeAgo(news.createdAt)} · 
            ${readTime(news.content)} min read
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ===== SEARCH NEWS =====
function searchNews() {
  const query = document.getElementById('search-input').value.toLowerCase();
  const cards = document.querySelectorAll('.news-card');
  cards.forEach(card => {
    const title = card.querySelector('.news-title').textContent.toLowerCase();
    card.style.display = title.includes(query) ? 'flex' : 'none';
  });
}

// ===== FILTER BY CATEGORY =====
async function filterByCategory(category) {
  try {
    const response = await fetch(`${API_URL}/news/category/${category}`);
    const news = await response.json();
    displayNews(news);
    document.querySelector('.section-title').innerHTML = 
      `${category} News <span class="badge">${news.length}</span>`;
  } catch (error) {
    console.log('Filter error:', error);
  }
}

// ===== TIME AGO =====
function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return `${diff} seconds ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  return `${Math.floor(diff / 86400)} days ago`;
}

// ===== READ TIME =====
function readTime(content) {
  const words = content.split(' ').length;
  return Math.ceil(words / 200);
}

// ===== CHECK LOGIN =====
function checkLogin() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const navRight = document.getElementById('nav-right');

  if (token && user) {
    navRight.innerHTML = `
      <span style="color:#a0aec0;font-size:14px">Hi, ${user.username}</span>
      ${user.role === 'admin' ? '<a href="pages/admin.html"><button class="btn-login">Admin</button></a>' : ''}
      <button class="btn-login" onclick="logout()">Logout</button>
    `;
  }
}

// ===== LOGOUT =====
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.reload();
}

// ===== FETCH LIVE PRICES =====
async function fetchLivePrices() {
  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,solana,ripple&vs_currencies=usd&include_24hr_change=true'
    );
    const data = await response.json();

    document.getElementById('btc-price').textContent = `$${data.bitcoin.usd.toLocaleString()}`;
    document.getElementById('eth-price').textContent = `$${data.ethereum.usd.toLocaleString()}`;
    document.getElementById('bnb-price').textContent = `$${data.binancecoin.usd.toLocaleString()}`;
    document.getElementById('sol-price').textContent = `$${data.solana.usd.toLocaleString()}`;
    document.getElementById('xrp-price').textContent = `$${data.ripple.usd.toLocaleString()}`;

    document.getElementById('prices-container').innerHTML = `
      <div class="coin-row">
        <div class="coin-info">
          <div class="coin-name">Bitcoin</div>
          <div class="coin-sym">BTC</div>
        </div>
        <div>
          <div class="coin-price">$${data.bitcoin.usd.toLocaleString()}</div>
          <div class="${data.bitcoin.usd_24h_change >= 0 ? 'coin-change-up' : 'coin-change-down'}">
            ${data.bitcoin.usd_24h_change >= 0 ? '+' : ''}${data.bitcoin.usd_24h_change.toFixed(2)}%
          </div>
        </div>
      </div>
      <div class="coin-row">
        <div class="coin-info">
          <div class="coin-name">Ethereum</div>
          <div class="coin-sym">ETH</div>
        </div>
        <div>
          <div class="coin-price">$${data.ethereum.usd.toLocaleString()}</div>
          <div class="${data.ethereum.usd_24h_change >= 0 ? 'coin-change-up' : 'coin-change-down'}">
            ${data.ethereum.usd_24h_change >= 0 ? '+' : ''}${data.ethereum.usd_24h_change.toFixed(2)}%
          </div>
        </div>
      </div>
      <div class="coin-row">
        <div class="coin-info">
          <div class="coin-name">Solana</div>
          <div class="coin-sym">SOL</div>
        </div>
        <div>
          <div class="coin-price">$${data.solana.usd.toLocaleString()}</div>
          <div class="${data.solana.usd_24h_change >= 0 ? 'coin-change-up' : 'coin-change-down'}">
            ${data.solana.usd_24h_change >= 0 ? '+' : ''}${data.solana.usd_24h_change.toFixed(2)}%
          </div>
        </div>
      </div>
      <div class="coin-row">
        <div class="coin-info">
          <div class="coin-name">BNB</div>
          <div class="coin-sym">BNB</div>
        </div>
        <div>
          <div class="coin-price">$${data.binancecoin.usd.toLocaleString()}</div>
          <div class="${data.binancecoin.usd_24h_change >= 0 ? 'coin-change-up' : 'coin-change-down'}">
            ${data.binancecoin.usd_24h_change >= 0 ? '+' : ''}${data.binancecoin.usd_24h_change.toFixed(2)}%
          </div>
        </div>
      </div>
      <div class="coin-row">
        <div class="coin-info">
          <div class="coin-name">XRP</div>
          <div class="coin-sym">XRP</div>
        </div>
        <div>
          <div class="coin-price">$${data.ripple.usd.toLocaleString()}</div>
          <div class="${data.ripple.usd_24h_change >= 0 ? 'coin-change-up' : 'coin-change-down'}">
            ${data.ripple.usd_24h_change >= 0 ? '+' : ''}${data.ripple.usd_24h_change.toFixed(2)}%
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    console.log('Price fetch error:', error);
  }
}

// ===== ON PAGE LOAD =====
window.onload = function () {
  fetchNews();
  checkLogin();
  fetchLivePrices();
  setInterval(fetchLivePrices, 60000);
};