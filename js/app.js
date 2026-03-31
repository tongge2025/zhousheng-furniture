/* ============================================
   周生家具 - 核心应用逻辑
   ============================================ */

class FurnitureApp {
  constructor() {
    this.data = null;
    this.currentPage = 'home';
    this.init();
  }

  async init() {
    await this.loadData();
    this.setupEventListeners();
    this.setupScrollAnimations();
    this.setupHeader();
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  }

  async loadData() {
    try {
      const response = await fetch('data/furniture-data.json');
      this.data = await response.json();
      const edited = localStorage.getItem('furniture_edit_data');
      if (edited) {
        const parsed = JSON.parse(edited);
        if (parsed.furniture) this.data.furniture = parsed.furniture;
        if (parsed.categories) this.data.categories = parsed.categories;
        if (parsed.packages) this.data.packages = parsed.packages;
      }
    } catch (e) {
      console.error('Failed to load data:', e);
      this.data = { categories: [], furniture: [], packages: [] };
    }
  }

  handleRoute() {
    const hash = window.location.hash.slice(1) || '/';
    const [path, ...params] = hash.split('/').filter(Boolean);
    const param = params.join('/');
    this.currentPage = path || 'home';
    this.currentPageParam = param;

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    switch (this.currentPage) {
      case 'home': case '':
        this.renderHomePage(); break;
      case 'category':
        this.renderCategoryPage(param); break;
      case 'product':
        this.renderProductPage(param); break;
      case 'smart':
        this.renderSmartPage(param); break;
      case 'packages':
        this.renderPackagesPage(); break;
      case 'about':
        this.renderAboutPage(); break;
      case 'contact':
        this.renderContactPage(); break;
      default:
        this.renderHomePage();
    }

    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href && href.includes(this.currentPage)) link.classList.add('active');
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.closeMobileMenu();
  }

  navigate(path) {
    window.location.hash = path;
  }

  setupEventListeners() {
    const toggle = document.querySelector('.menu-toggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        document.querySelector('.mobile-menu')?.classList.toggle('active');
        document.body.style.overflow = toggle.classList.contains('active') ? 'hidden' : '';
      });
    }
  }

  closeMobileMenu() {
    const toggle = document.querySelector('.menu-toggle');
    if (toggle) {
      toggle.classList.remove('active');
      document.querySelector('.mobile-menu')?.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  setupHeader() {
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
      header?.classList.toggle('scrolled', window.scrollY > 50);
      document.querySelector('.back-to-top')?.classList.toggle('visible', window.scrollY > 600);
    });
    document.querySelector('.back-to-top')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  setupScrollAnimations() {
    this.scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  }

  observeAnimations() {
    if (this.scrollObserver) {
      document.querySelectorAll('.animate-on-scroll').forEach(el => this.scrollObserver.observe(el));
    }
  }

  getCategoryById(id) { return this.data.categories.find(c => c.id === id); }
  getFurnitureById(id) { return this.data.furniture.find(f => f.id === id); }
  getFurnitureByCategory(catId) { return this.data.furniture.filter(f => f.category === catId); }
  getFurnitureBySubcategory(catId, sub) { return this.data.furniture.filter(f => f.category === catId && f.subcategory === sub); }
  getTierName(tier) { return { premium: '高端轻奢', mid: '中端实用', value: '高性价比' }[tier] || tier; }
  formatPrice(p) { return '¥' + p.toLocaleString(); }

  showToast(msg) {
    let c = document.querySelector('.toast-container');
    if (!c) { c = document.createElement('div'); c.className = 'toast-container'; document.body.appendChild(c); }
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; c.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }

  // === HOME ===
  renderHomePage() {
    const main = document.getElementById('main-content');
    const featured = this.data.furniture.filter(f => f.featured).slice(0, 8);
    main.innerHTML = `
    <div class="page active" id="page-home">
      <section class="hero">
        <div class="hero-bg"><img src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1920&h=1080&fit=crop" alt="周生家具"></div>
        <div class="hero-overlay"></div>
        <div class="hero-content">
          <div class="hero-en">PURECASA FURNITURE</div>
          <h1 class="hero-title">周生家具 · 品质生活</h1>
          <p class="hero-desc">每一件家具，都是对生活品质的执着追求。<br>甄选全球优质材质，为您打造理想家居空间。</p>
          <div class="hero-actions">
            <a href="#/category" class="btn-primary">浏览全系列</a>
            <a href="#/smart" class="btn-outline">智能选品</a>
          </div>
        </div>
        <div class="scroll-indicator"><div class="scroll-line"></div><span>SCROLL</span></div>
      </section>

      <section class="section">
        <div class="container">
          <div class="accent-line animate-on-scroll"></div>
          <h2 class="section-title animate-on-scroll">分类浏览</h2>
          <p class="section-subtitle animate-on-scroll">按空间探索，找到属于您的那一款</p>
          <div class="categories-grid">
            ${this.data.categories.map((c, i) => `
              <a href="#/category/${c.id}" class="category-card animate-on-scroll" style="animation-delay:${i * 0.1}s">
                <img src="${c.image}" alt="${c.name}" loading="lazy">
                <div class="category-card-overlay">
                  <div class="category-card-icon">${c.icon}</div>
                  <div class="category-card-name">${c.name}</div>
                  <div class="category-card-desc">${c.description}</div>
                </div>
              </a>`).join('')}
          </div>
        </div>
      </section>

      <section class="section" style="background:var(--color-bg-warm)">
        <div class="container">
          <div class="accent-line animate-on-scroll"></div>
          <h2 class="section-title animate-on-scroll">热门推荐</h2>
          <p class="section-subtitle animate-on-scroll">精挑细选，匠心之作</p>
          <div class="featured-grid">
            ${featured.map((item, i) => `
              <div class="product-card animate-on-scroll" onclick="app.navigate('/product/${item.id}')" style="animation-delay:${i * 0.08}s">
                <div class="product-card-image">
                  <img src="${item.images[0]}" alt="${item.name}" loading="lazy">
                  ${item.tags[0] ? `<span class="product-card-tag">${item.tags[0]}</span>` : ''}
                </div>
                <div class="product-card-info">
                  <div class="product-card-name">${item.name}</div>
                  <div class="product-card-meta">${item.style} · ${item.material.split('+')[0].trim()}</div>
                </div>
              </div>`).join('')}
          </div>
        </div>
      </section>

      <section class="smart-selector">
        <div class="container">
          <div class="accent-line animate-on-scroll"></div>
          <h2 class="section-title animate-on-scroll">智能选品</h2>
          <p class="section-subtitle animate-on-scroll">告诉我们您的需求，为您匹配最佳方案</p>
          <div class="smart-selector-cards">
            <div class="smart-card animate-on-scroll" onclick="app.navigate('/smart/budget')">
              <div class="smart-card-icon">💰</div>
              <div class="smart-card-title">按预算选择</div>
              <div class="smart-card-desc">输入您的预算金额，智能匹配<br>该预算范围内的最佳家具组合方案</div>
              <span class="smart-card-btn">开始选择 →</span>
            </div>
            <div class="smart-card animate-on-scroll" onclick="app.navigate('/smart/tier')">
              <div class="smart-card-icon">✨</div>
              <div class="smart-card-title">按品质选择</div>
              <div class="smart-card-desc">选择您期望的品质档次，<br>为您推荐对应档次的精选组合</div>
              <span class="smart-card-btn">开始选择 →</span>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="accent-line animate-on-scroll"></div>
          <h2 class="section-title animate-on-scroll">搭配方案</h2>
          <p class="section-subtitle animate-on-scroll">成套搭配，省心省力</p>
          <div class="packages-grid">
            ${this.data.packages.slice(0, 3).map((pkg, i) => {
              const fi = this.getFurnitureById(pkg.items[0]);
              return `
              <div class="package-card animate-on-scroll" style="animation-delay:${i * 0.1}s">
                <div class="package-card-image"><img src="${fi ? fi.images[0] : ''}" alt="${pkg.name}" loading="lazy"></div>
                <div class="package-card-body">
                  <div class="package-card-tier">${this.getTierName(pkg.tier)}</div>
                  <div class="package-card-name">${pkg.name}</div>
                  <div class="package-card-desc">${pkg.description}</div>
                  <div class="package-card-tags">${pkg.tags.map(t => `<span class="package-tag">${t}</span>`).join('')}</div>
                  <span class="package-card-btn" onclick="app.navigate('/packages')">查看详情 →</span>
                </div>
              </div>`;
            }).join('')}
          </div>
          <div style="text-align:center;margin-top:48px" class="animate-on-scroll">
            <a href="#/packages" class="btn-outline" style="border-color:var(--color-primary);color:var(--color-primary)">查看全部方案</a>
          </div>
        </div>
      </section>
    </div>`;
    this.observeAnimations();
  }

  // === CATEGORY ===
  renderCategoryPage(catId) {
    if (!catId) { this.renderAllCategories(); return; }
    const cat = this.getCategoryById(catId);
    if (!cat) { this.renderHomePage(); return; }
    const furniture = this.getFurnitureByCategory(catId);
    const main = document.getElementById('main-content');
    main.innerHTML = `
    <div class="page active">
      <div class="container" style="padding-top:calc(var(--header-height) + 20px)">
        <div class="breadcrumb">
          <a href="#/">首页</a><span class="breadcrumb-sep">/</span>
          <a href="#/category">全部分类</a><span class="breadcrumb-sep">/</span><span>${cat.name}</span>
        </div>
        <h1 style="font-family:var(--font-display);font-size:2rem;margin-bottom:8px;letter-spacing:0.06em">${cat.name}</h1>
        <p style="color:var(--color-text-muted);margin-bottom:48px">${cat.description}</p>
        <div class="browse-layout">
          <div class="filter-sidebar">
            <div class="filter-title">筛选</div>
            <div class="filter-group">
              <div class="filter-group-title">子分类</div>
              <div class="filter-option active" onclick="app.filterSubcategory('${catId}','all')">全部 (${furniture.length})</div>
              ${cat.subcategories.map(s => {
                const cnt = furniture.filter(f => f.subcategory === s).length;
                return cnt > 0 ? `<div class="filter-option" onclick="app.filterSubcategory('${catId}','${s}')">${s} (${cnt})</div>` : '';
              }).join('')}
            </div>
            <div class="filter-group">
              <div class="filter-group-title">档次</div>
              <div class="filter-option" onclick="app.filterTier('${catId}','premium')">高端轻奢</div>
              <div class="filter-option" onclick="app.filterTier('${catId}','mid')">中端实用</div>
              <div class="filter-option" onclick="app.filterTier('${catId}','value')">高性价比</div>
            </div>
          </div>
          <div>
            <div class="products-header"><span class="products-count" id="products-count">共 ${furniture.length} 件家具</span></div>
            <div class="products-grid" id="products-grid">${furniture.map(i => this.renderProductCard(i)).join('')}</div>
          </div>
        </div>
      </div>
    </div>`;
  }

  renderAllCategories() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
    <div class="page active">
      <div class="container" style="padding-top:calc(var(--header-height)+20px);padding-bottom:80px">
        <div class="breadcrumb"><a href="#/">首页</a><span class="breadcrumb-sep">/</span><span>全部分类</span></div>
        <h1 style="font-family:var(--font-display);font-size:2.2rem;margin-bottom:48px;letter-spacing:0.06em">全部分类</h1>
        ${this.data.categories.map(cat => {
          const items = this.getFurnitureByCategory(cat.id);
          return `<div style="margin-bottom:60px" class="animate-on-scroll">
            <h2 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:24px;letter-spacing:0.04em">${cat.icon} ${cat.name}</h2>
            <div class="products-grid">${items.slice(0, 4).map(i => this.renderProductCard(i)).join('')}</div>
            ${items.length > 4 ? `<div style="text-align:center;margin-top:24px"><a href="#/category/${cat.id}" class="package-card-btn">查看全部 ${items.length} 件 →</a></div>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
    this.observeAnimations();
  }

  filterSubcategory(catId, sub) {
    const items = sub === 'all' ? this.getFurnitureByCategory(catId) : this.getFurnitureBySubcategory(catId, sub);
    const g = document.getElementById('products-grid'), c = document.getElementById('products-count');
    if (g && c) { g.innerHTML = items.map(i => this.renderProductCard(i)).join(''); c.textContent = `共 ${items.length} 件家具`; }
  }

  filterTier(catId, tier) {
    const items = this.getFurnitureByCategory(catId).filter(f => f.tier === tier);
    const g = document.getElementById('products-grid'), c = document.getElementById('products-count');
    if (g && c) { g.innerHTML = items.map(i => this.renderProductCard(i)).join(''); c.textContent = `共 ${items.length} 件家具`; }
  }

  renderProductCard(item) {
    return `<div class="product-card" onclick="app.navigate('/product/${item.id}')">
      <div class="product-card-image"><img src="${item.images[0]}" alt="${item.name}" loading="lazy">
        ${item.tags[0] ? `<span class="product-card-tag">${item.tags[0]}</span>` : ''}</div>
      <div class="product-card-info"><div class="product-card-name">${item.name}</div>
        <div class="product-card-meta">${item.style} · ${item.material.split('+')[0].trim()}</div></div></div>`;
  }

  // === PRODUCT DETAIL ===
  renderProductPage(id) {
    const item = this.getFurnitureById(id);
    if (!item) { this.renderHomePage(); return; }
    const cat = this.getCategoryById(item.category);
    const main = document.getElementById('main-content');
    main.innerHTML = `
    <div class="page active">
      <div class="container detail-page">
        <div class="breadcrumb">
          <a href="#/">首页</a><span class="breadcrumb-sep">/</span>
          <a href="#/category/${item.category}">${cat ? cat.name : ''}</a><span class="breadcrumb-sep">/</span><span>${item.name}</span>
        </div>
        <a href="javascript:history.back()" class="detail-back">← 返回</a>
        <div class="detail-layout">
          <div class="detail-gallery">
            <div class="detail-main-image"><img id="main-image" src="${item.images[0]}" alt="${item.name}"></div>
            <div class="detail-thumbnails">${item.images.map((img, i) => `
              <div class="detail-thumb ${i === 0 ? 'active' : ''}" onclick="app.switchImage('${img}',this)">
                <img src="${img}" alt="${item.name} ${i+1}"></div>`).join('')}</div>
          </div>
          <div class="detail-info">
            <div class="detail-category">${cat ? cat.icon + ' ' + cat.name : ''} · ${item.subcategory}</div>
            <h1 class="detail-name">${item.name}</h1>
            <div class="detail-tags">${item.tags.map(t => `<span class="detail-tag">${t}</span>`).join('')}<span class="detail-tag">${this.getTierName(item.tier)}</span></div>
            <p class="detail-desc">${item.description}</p>
            <div class="detail-specs">
              <div class="spec-row"><span class="spec-label">材质</span><span class="spec-value">${item.material}</span></div>
              <div class="spec-row"><span class="spec-label">尺寸</span><span class="spec-value">${item.dimensions}</span></div>
              <div class="spec-row"><span class="spec-label">颜色</span><span class="spec-value">${item.color}</span></div>
              <div class="spec-row"><span class="spec-label">风格</span><span class="spec-value">${item.style}</span></div>
              <div class="spec-row"><span class="spec-label">结构</span><span class="spec-value">${item.structure}</span></div>
            </div>
            <div class="detail-cta">
              <button class="btn-cta-primary" onclick="app.showToast('欢迎到店咨询，我们将为您提供专属服务')">到店咨询</button>
              <button class="btn-cta-secondary" onclick="app.navigate('/smart/budget')">智能搭配</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  switchImage(src, el) {
    document.getElementById('main-image').src = src;
    document.querySelectorAll('.detail-thumb').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
  }

  // === SMART SELECT ===
  renderSmartPage(mode) {
    const main = document.getElementById('main-content');
    main.innerHTML = `
    <div class="page active">
      <div class="smart-select-page">
        <div class="smart-steps" id="smart-steps">
          ${mode === 'budget' ? this.renderBudgetSteps() : this.renderTierSteps()}
        </div>
      </div>
    </div>`;
  }

  renderBudgetSteps() {
    return `
      <div class="smart-step active" id="smart-step-1">
        <h2 class="smart-step-title">选择空间分类</h2>
        <p class="smart-step-desc">请选择您想配置家具的空间</p>
        <div class="smart-options">
          ${this.data.categories.filter(c => c.id !== 'custom').map(c => `
            <div class="smart-option" onclick="app.selectSmartOption(this,'budget-cat','${c.id}')">
              <div class="smart-option-icon">${c.icon}</div>
              <div class="smart-option-name">${c.name}</div>
              <div class="smart-option-desc">${c.subcategories.slice(0, 3).join(' · ')}</div>
            </div>`).join('')}
          <div class="smart-option" onclick="app.selectSmartOption(this,'budget-cat','all')">
            <div class="smart-option-icon">🏠</div>
            <div class="smart-option-name">全屋配套</div>
            <div class="smart-option-desc">客厅 + 餐厅 + 卧室 + 书房</div>
          </div>
        </div>
      </div>
      <div class="smart-step" id="smart-step-2">
        <h2 class="smart-step-title">输入您的预算</h2>
        <p class="smart-step-desc">我们将为您匹配预算范围内的最佳方案（允许±30%浮动）</p>
        <div class="smart-input-group">
          <label>预算金额（元）</label>
          <input type="number" id="budget-input" placeholder="例如：50000" min="1000" step="1000">
        </div>
        <div class="smart-nav">
          <button class="btn-smart btn-smart-outline" onclick="app.smartPrevStep(1)">← 上一步</button>
          <button class="btn-smart btn-smart-primary" onclick="app.calculateBudget()">开始匹配 →</button>
        </div>
      </div>
      <div class="smart-step" id="smart-step-3">
        <div id="smart-results-container"></div>
        <div class="smart-nav" style="margin-top:40px">
          <button class="btn-smart btn-smart-outline" onclick="app.smartPrevStep(2)">← 重新选择</button>
          <button class="btn-smart btn-smart-outline" onclick="app.navigate('/smart/tier')">按品质选择</button>
        </div>
      </div>`;
  }

  renderTierSteps() {
    return `
      <div class="smart-step active" id="smart-step-1">
        <h2 class="smart-step-title">选择品质档次</h2>
        <p class="smart-step-desc">请选择您期望的品质档次</p>
        <div class="smart-options">
          <div class="smart-option" onclick="app.selectSmartOption(this,'tier','premium')">
            <div class="smart-option-icon">👑</div><div class="smart-option-name">高端轻奢</div>
            <div class="smart-option-desc">进口材质 · 设计师款 · 顶级工艺</div></div>
          <div class="smart-option" onclick="app.selectSmartOption(this,'tier','mid')">
            <div class="smart-option-icon">💎</div><div class="smart-option-name">中端实用</div>
            <div class="smart-option-desc">优质材质 · 品质做工 · 舒适耐用</div></div>
          <div class="smart-option" onclick="app.selectSmartOption(this,'tier','value')">
            <div class="smart-option-icon">🌿</div><div class="smart-option-name">高性价比</div>
            <div class="smart-option-desc">经济实惠 · 环保实用 · 超值之选</div></div>
        </div>
      </div>
      <div class="smart-step" id="smart-step-2">
        <h2 class="smart-step-title">选择空间分类</h2>
        <p class="smart-step-desc">请选择您想配置家具的空间</p>
        <div class="smart-options">
          ${this.data.categories.filter(c => c.id !== 'custom').map(c => `
            <div class="smart-option" onclick="app.selectSmartOption(this,'tier-cat','${c.id}')">
              <div class="smart-option-icon">${c.icon}</div><div class="smart-option-name">${c.name}</div>
              <div class="smart-option-desc">${c.subcategories.slice(0, 3).join(' · ')}</div></div>`).join('')}
        </div>
        <div class="smart-nav"><button class="btn-smart btn-smart-outline" onclick="app.smartPrevStep(1)">← 上一步</button></div>
      </div>
      <div class="smart-step" id="smart-step-3">
        <div id="smart-results-container"></div>
        <div class="smart-nav" style="margin-top:40px">
          <button class="btn-smart btn-smart-outline" onclick="app.smartPrevStep(2)">← 重新选择</button>
          <button class="btn-smart btn-smart-outline" onclick="app.navigate('/smart/budget')">按预算选择</button>
        </div>
      </div>`;
  }

  selectSmartOption(el, type, val) {
    el.closest('.smart-options')?.querySelectorAll('.smart-option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
    setTimeout(() => {
      if (type === 'budget-cat') { this._selectedCat = val; this.smartNextStep(2); }
      else if (type === 'tier') { this._selectedTier = val; this.smartNextStep(2); }
      else if (type === 'tier-cat') { this._selectedCat = val; this.showTierResults(); }
    }, 300);
  }

  smartNextStep(n) {
    document.querySelectorAll('.smart-step').forEach(s => s.classList.remove('active'));
    document.getElementById(`smart-step-${n}`)?.classList.add('active');
    window.scrollTo({ top: 200, behavior: 'smooth' });
  }
  smartPrevStep(n) { this.smartNextStep(n); }

  calculateBudget() {
    const budget = parseInt(document.getElementById('budget-input').value);
    if (!budget || budget < 1000) { this.showToast('请输入有效的预算金额（最低1000元）'); return; }
    const catId = this._selectedCat;
    let items = catId === 'all' ? this.data.furniture.filter(f => f.category !== 'custom') : this.getFurnitureByCategory(catId);
    const minB = budget * 0.7, maxB = budget * 1.3;
    const pkgs = this.generateBudgetPackages(items, budget, minB, maxB);
    this.showBudgetResults(pkgs, budget, minB, maxB);
  }

  generateBudgetPackages(items, target, min, max) {
    const results = [];
    for (const tier of ['premium', 'mid', 'value']) {
      const ti = items.filter(i => i.tier === tier).sort(() => Math.random() - 0.5);
      if (!ti.length) continue;
      const sel = []; let tot = 0;
      for (const item of ti) { if (tot + item.price <= max) { sel.push(item); tot += item.price; } if (tot >= min) break; }
      if (sel.length > 0 && tot >= min * 0.5) results.push({ name: `${this.getTierName(tier)}方案`, tier, items: sel, total: tot, withinBudget: tot >= min && tot <= max });
    }
    // Mixed
    const mi = [...items].sort(() => Math.random() - 0.5);
    const ms = []; let mt = 0;
    for (const item of mi) { if (mt + item.price <= max) { ms.push(item); mt += item.price; } if (mt >= min) break; }
    if (ms.length > 0) results.push({ name: '综合推荐方案', tier: 'mixed', items: ms, total: mt, withinBudget: mt >= min && mt <= max });
    return results;
  }

  showBudgetResults(pkgs, budget, min, max) {
    this.smartNextStep(3);
    document.getElementById('smart-results-container').innerHTML = `
      <div class="results-header">
        <h2 class="results-title">为您匹配到 ${pkgs.length} 套方案</h2>
        <p class="results-budget">预算范围：${this.formatPrice(min)} — ${this.formatPrice(max)}</p>
      </div>
      ${pkgs.map(p => this.renderResultPackage(p)).join('')}`;
  }

  showTierResults() {
    const tier = this._selectedTier, catId = this._selectedCat;
    let items = catId ? this.getFurnitureByCategory(catId) : this.data.furniture;
    items = items.filter(i => i.tier === tier);
    this.smartNextStep(3);
    const container = document.getElementById('smart-results-container');
    if (!items.length) {
      container.innerHTML = `<div class="results-header"><h2 class="results-title">暂无匹配方案</h2></div><div class="empty-state"><div class="empty-state-icon">📭</div><p>请尝试其他档次或分类</p></div>`;
      return;
    }
    const total = items.reduce((s, i) => s + i.price, 0);
    container.innerHTML = `
      <div class="results-header">
        <h2 class="results-title">${this.getTierName(tier)} · 精选推荐</h2>
        <p class="results-budget">共 ${items.length} 件家具，合计 ${this.formatPrice(total)}</p>
      </div>
      ${this.renderResultPackage({ name: `${this.getTierName(tier)}全配方案`, tier, items, total, withinBudget: true }, true)}`;
  }

  renderResultPackage(pkg, expanded = false) {
    return `
    <div class="result-package ${expanded ? 'expanded' : ''}" onclick="this.classList.toggle('expanded')">
      <div class="result-package-header">
        <div><span class="result-package-name">${pkg.name}</span>
          ${pkg.withinBudget ? '<span style="color:var(--color-accent);font-size:0.78rem;margin-left:12px">✓ 在预算范围内</span>' : '<span style="color:#e67e22;font-size:0.78rem;margin-left:12px">⚠ 接近预算边界</span>'}</div>
        <span class="result-package-total">${this.formatPrice(pkg.total)}</span>
        <span class="result-package-toggle">▼</span>
      </div>
      <div class="result-package-items">
        <div class="result-items-list">
          ${pkg.items.map(item => `
            <div class="result-item" onclick="event.stopPropagation();app.navigate('/product/${item.id}')">
              <div class="result-item-image"><img src="${item.images[0]}" alt="${item.name}" loading="lazy"></div>
              <div class="result-item-info">
                <div class="result-item-name">${item.name}</div>
                <div class="result-item-material">${item.material.split('+')[0].trim()} · ${item.dimensions}</div>
                <div class="result-item-price">${this.formatPrice(item.price)}</div>
              </div>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
  }

  // === PACKAGES ===
  renderPackagesPage() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
    <div class="page active">
      <div class="container" style="padding-top:calc(var(--header-height)+20px);padding-bottom:80px">
        <div class="breadcrumb"><a href="#/">首页</a><span class="breadcrumb-sep">/</span><span>搭配方案</span></div>
        <div class="accent-line" style="margin-top:20px"></div>
        <h1 class="section-title" style="text-align:left;margin-bottom:8px">精选搭配方案</h1>
        <p class="section-subtitle" style="text-align:left;margin-bottom:48px">专业设计师搭配，成套选购更省心</p>
        <div class="packages-grid">
          ${this.data.packages.map((pkg, i) => {
            const fi = this.getFurnitureById(pkg.items[0]);
            const total = pkg.items.reduce((s, id) => { const f = this.getFurnitureById(id); return s + (f ? f.price : 0); }, 0);
            return `<div class="package-card animate-on-scroll" style="animation-delay:${i*0.1}s">
              <div class="package-card-image"><img src="${fi ? fi.images[0] : ''}" alt="${pkg.name}" loading="lazy"></div>
              <div class="package-card-body">
                <div class="package-card-tier">${this.getTierName(pkg.tier)}</div>
                <div class="package-card-name">${pkg.name}</div>
                <div class="package-card-desc">${pkg.description}</div>
                <div class="package-card-tags">${pkg.tags.map(t => `<span class="package-tag">${t}</span>`).join('')}<span class="package-tag">共${pkg.items.length}件</span><span class="package-tag">合计 ${this.formatPrice(total)}</span></div>
                <div style="margin-top:20px;display:flex;gap:16px">
                  <button class="btn-cta-primary" style="padding:12px 28px;font-size:0.82rem" onclick="app.showToast('欢迎到店咨询，我们将为您提供专属服务')">到店咨询</button>
                  <button class="btn-cta-secondary" style="padding:12px 28px;font-size:0.82rem" onclick="app.showPackageDetail('${pkg.id}')">查看明细</button>
                </div>
              </div></div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
    this.observeAnimations();
  }

  showPackageDetail(pkgId) {
    const pkg = this.data.packages.find(p => p.id === pkgId);
    if (!pkg) return;
    const items = pkg.items.map(id => this.getFurnitureById(id)).filter(Boolean);
    const total = items.reduce((s, i) => s + i.price, 0);
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px;animation:fadeIn 0.3s ease';
    modal.onclick = e => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
    <div style="background:#fff;max-width:700px;width:100%;max-height:80vh;overflow-y:auto;padding:40px;animation:scaleIn 0.3s ease">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:28px">
        <h2 style="font-family:var(--font-display);font-size:1.4rem;letter-spacing:0.04em">${pkg.name}</h2>
        <button onclick="this.closest('div[style*=fixed]').remove()" style="font-size:1.5rem;color:#999;cursor:pointer">×</button>
      </div>
      <p style="color:var(--color-text-light);margin-bottom:28px">${pkg.description}</p>
      <div style="border-top:1px solid var(--color-border-light);padding-top:20px">
        ${items.map(item => `
        <div style="display:flex;gap:16px;padding:16px 0;border-bottom:1px solid var(--color-border-light);cursor:pointer" onclick="app.navigate('/product/${item.id}');this.closest('div[style*=fixed]').remove()">
          <img src="${item.images[0]}" style="width:80px;height:100px;object-fit:cover" alt="${item.name}">
          <div><div style="font-size:0.95rem;margin-bottom:4px">${item.name}</div>
            <div style="font-size:0.82rem;color:var(--color-text-muted);margin-bottom:4px">${item.material.split('+')[0].trim()}</div>
            <div style="color:var(--color-accent-dark)">${this.formatPrice(item.price)}</div></div></div>`).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:20px;margin-top:20px;border-top:2px solid var(--color-primary)">
        <span style="font-size:0.9rem;color:var(--color-text-light)">合计 ${items.length} 件</span>
        <span style="font-size:1.3rem;color:var(--color-accent-dark);font-weight:500">${this.formatPrice(total)}</span>
      </div>
    </div>`;
    document.body.appendChild(modal);
  }

  // === ABOUT ===
  renderAboutPage() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
    <div class="page active">
      <div class="about-hero">
        <div class="about-hero-bg"><img src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1920&h=800&fit=crop" alt="关于我们"></div>
        <div class="about-hero-content"><h1>关于周生</h1><p>以匠心致初心，以品质致生活</p></div>
      </div>
      <div class="about-content">
        <div class="container">
          <div class="about-grid animate-on-scroll">
            <div class="about-image"><img src="https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=800&h=1000&fit=crop" alt="展厅"></div>
            <div class="about-text">
              <h2>始于品质，忠于生活</h2>
              <p>周生家具创立于2015年，始终秉持"以匠心致初心"的品牌理念，专注于为追求品质生活的家庭提供高品质家具解决方案。</p>
              <p>我们与全球优质供应商深度合作，甄选意大利头层牛皮、北美黑胡桃木、西班牙岩板等顶级材质，每一件家具都经过严格的品控检测。</p>
              <p>从选材到工艺，从设计到服务，周生家具致力于让每一位顾客都能感受到品质生活的美好。</p>
            </div>
          </div>
          <div class="about-values animate-on-scroll">
            <div class="value-card"><div class="value-icon">🎯</div><div class="value-title">品质承诺</div><div class="value-desc">每一件家具都经过严格品控，进口环保材料，让您安心使用</div></div>
            <div class="value-card"><div class="value-icon">🎨</div><div class="value-title">设计美学</div><div class="value-desc">紧跟国际设计趋势，融合东方美学，打造兼具颜值与实用的家具</div></div>
            <div class="value-card"><div class="value-icon">🤝</div><div class="value-title">专属服务</div><div class="value-desc">提供免费上门测量、方案设计、配送安装及售后保障全流程服务</div></div>
          </div>
        </div>
      </div>
    </div>`;
    this.observeAnimations();
  }

  // === CONTACT ===
  renderContactPage() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
    <div class="page active">
      <div class="contact-section">
        <div class="container">
          <div class="contact-grid">
            <div class="contact-info animate-on-scroll">
              <h2>联系我们</h2>
              <p>欢迎到店体验，我们的专业顾问将为您提供一对一的家居搭配咨询服务。</p>
              <div class="contact-item"><div class="contact-item-icon">📍</div><div><div class="contact-item-label">店铺地址</div><div class="contact-item-value">XX市XX区XX路XX号 周生家具生活馆</div></div></div>
              <div class="contact-item"><div class="contact-item-icon">📞</div><div><div class="contact-item-label">咨询电话</div><div class="contact-item-value">400-888-XXXX</div></div></div>
              <div class="contact-item"><div class="contact-item-icon">🕐</div><div><div class="contact-item-label">营业时间</div><div class="contact-item-value">周一至周日 10:00 - 21:00</div></div></div>
              <div class="contact-item"><div class="contact-item-icon">💬</div><div><div class="contact-item-label">微信客服</div><div class="contact-item-value">PureCasa_2024</div></div></div>
            </div>
            <div class="contact-form animate-on-scroll">
              <h3>在线预约咨询</h3>
              <form onsubmit="event.preventDefault();app.showToast('预约成功，我们将尽快联系您！')">
                <div class="form-row">
                  <div class="form-group"><label>您的姓名</label><input type="text" placeholder="请输入姓名" required></div>
                  <div class="form-group"><label>联系电话</label><input type="tel" placeholder="请输入手机号" required></div>
                </div>
                <div class="form-group"><label>感兴趣的空间</label><select><option value="">请选择</option><option>客厅</option><option>餐厅</option><option>卧室</option><option>书房</option><option>全屋定制</option></select></div>
                <div class="form-group"><label>预算范围</label><select><option value="">请选择</option><option>1万以下</option><option>1-3万</option><option>3-5万</option><option>5-10万</option><option>10万以上</option></select></div>
                <div class="form-group"><label>补充说明</label><textarea placeholder="请描述您的需求或问题..."></textarea></div>
                <button type="submit" class="btn-submit">提交预约</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>`;
    this.observeAnimations();
  }
}

const app = new FurnitureApp();
