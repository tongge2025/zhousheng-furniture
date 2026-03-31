/* ============================================
   周生家具 - 后台管理系统
   ============================================ */

class AdminApp {
  constructor() {
    this.data = null;
    this.isLoggedIn = sessionStorage.getItem('admin_logged_in') === 'true';
    this.currentTab = 'dashboard';
    this.editingItem = null;
    this.init();
  }

  async init() {
    await this.loadData();
    this.bindEvents();
    if (this.isLoggedIn) {
      this.showAdmin();
    } else {
      this.showLogin();
    }
  }

  async loadData() {
    try {
      // Try to load edited data first
      const edited = localStorage.getItem('furniture_edit_data');
      if (edited) {
        this.data = JSON.parse(edited);
      } else {
        const resp = await fetch('../data/furniture-data.json');
        this.data = await resp.json();
      }
    } catch (e) {
      // If admin is opened standalone, try alternative path
      try {
        const resp = await fetch('data/furniture-data.json');
        this.data = await resp.json();
        const edited = localStorage.getItem('furniture_edit_data');
        if (edited) {
          const parsed = JSON.parse(edited);
          Object.assign(this.data, parsed);
        }
      } catch (e2) {
        console.error('Failed to load data');
        this.data = { categories: [], furniture: [], packages: [] };
      }
    }
  }

  saveData() {
    localStorage.setItem('furniture_edit_data', JSON.stringify(this.data));
  }

  bindEvents() {
    document.getElementById('login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.getElementById('login-user').value;
      const pass = document.getElementById('login-pass').value;
      if (user === 'admin' && pass === 'admin888') {
        sessionStorage.setItem('admin_logged_in', 'true');
        this.isLoggedIn = true;
        this.showAdmin();
      } else {
        alert('用户名或密码错误\n提示：admin / admin888');
      }
    });
  }

  showLogin() {
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('admin-page').style.display = 'none';
  }

  showAdmin() {
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('admin-page').style.display = 'block';
    this.renderSidebar();
    this.switchTab('dashboard');
  }

  logout() {
    sessionStorage.removeItem('admin_logged_in');
    this.isLoggedIn = false;
    this.showLogin();
  }

  renderSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    sidebar.innerHTML = `
      <div class="admin-brand">
        <div class="admin-brand-icon">周</div>
        <span>后台管理</span>
      </div>
      <nav class="admin-nav">
        <a class="admin-nav-item active" data-tab="dashboard" onclick="admin.switchTab('dashboard')">
          <span class="admin-nav-icon">📊</span> 数据概览
        </a>
        <a class="admin-nav-item" data-tab="furniture" onclick="admin.switchTab('furniture')">
          <span class="admin-nav-icon">🛋️</span> 家具管理
        </a>
        <a class="admin-nav-item" data-tab="categories" onclick="admin.switchTab('categories')">
          <span class="admin-nav-icon">📁</span> 分类管理
        </a>
        <a class="admin-nav-item" data-tab="packages" onclick="admin.switchTab('packages')">
          <span class="admin-nav-icon">📦</span> 方案管理
        </a>
      </nav>
      <div class="admin-sidebar-bottom">
        <a href="../index.html" class="admin-nav-item" target="_blank">
          <span class="admin-nav-icon">🌐</span> 查看前台
        </a>
        <a class="admin-nav-item" onclick="admin.logout()">
          <span class="admin-nav-icon">🚪</span> 退出登录
        </a>
      </div>
    `;
  }

  switchTab(tab) {
    this.currentTab = tab;
    document.querySelectorAll('.admin-nav-item').forEach(i => i.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`)?.classList.add('active');
    const content = document.getElementById('admin-content');
    switch (tab) {
      case 'dashboard': this.renderDashboard(content); break;
      case 'furniture': this.renderFurnitureList(content); break;
      case 'categories': this.renderCategories(content); break;
      case 'packages': this.renderPackages(content); break;
    }
  }

  // === DASHBOARD ===
  renderDashboard(el) {
    const totalFurniture = this.data.furniture.length;
    const totalCategories = this.data.categories.length;
    const totalPackages = this.data.packages.length;
    const avgPrice = totalFurniture > 0 ? Math.round(this.data.furniture.reduce((s, f) => s + f.price, 0) / totalFurniture) : 0;

    const catCounts = {};
    this.data.furniture.forEach(f => { catCounts[f.category] = (catCounts[f.category] || 0) + 1; });

    el.innerHTML = `
      <div class="admin-header-bar">
        <h1>数据概览</h1>
        <span class="admin-date">${new Date().toLocaleDateString('zh-CN')}</span>
      </div>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">🛋️</div>
          <div class="stat-info"><div class="stat-number">${totalFurniture}</div><div class="stat-label">家具总数</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📁</div>
          <div class="stat-info"><div class="stat-number">${totalCategories}</div><div class="stat-label">大分类</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📦</div>
          <div class="stat-info"><div class="stat-number">${totalPackages}</div><div class="stat-label">搭配方案</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">💰</div>
          <div class="stat-info"><div class="stat-number">¥${avgPrice.toLocaleString()}</div><div class="stat-label">平均单价</div></div>
        </div>
      </div>
      <div class="admin-card">
        <div class="admin-card-header"><h3>各分类家具数量</h3></div>
        <div class="admin-card-body">
          ${this.data.categories.map(c => `
            <div class="stat-bar-row">
              <span class="stat-bar-label">${c.icon} ${c.name}</span>
              <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${(catCounts[c.id] || 0) / totalFurniture * 100}%"></div></div>
              <span class="stat-bar-num">${catCounts[c.id] || 0}</span>
            </div>`).join('')}
        </div>
      </div>
      <div class="admin-card">
        <div class="admin-card-header"><h3>最近添加</h3></div>
        <div class="admin-card-body">
          <table class="admin-table">
            <thead><tr><th>名称</th><th>分类</th><th>档次</th><th>价格</th></tr></thead>
            <tbody>
              ${this.data.furniture.slice(-5).reverse().map(f => {
                const cat = this.data.categories.find(c => c.id === f.category);
                return `<tr>
                  <td>${f.name}</td>
                  <td>${cat ? cat.name : f.category}</td>
                  <td>${this.getTierName(f.tier)}</td>
                  <td>¥${f.price.toLocaleString()}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  getTierName(t) { return { premium: '高端轻奢', mid: '中端实用', value: '高性价比' }[t] || t; }

  // === FURNITURE MANAGEMENT ===
  renderFurnitureList(el) {
    el.innerHTML = `
      <div class="admin-header-bar">
        <h1>家具管理</h1>
        <button class="admin-btn-primary" onclick="admin.showFurnitureForm()">+ 新增家具</button>
      </div>
      <div class="admin-card">
        <div class="admin-card-body" style="padding:0;overflow-x:auto">
          <table class="admin-table">
            <thead>
              <tr><th>图片</th><th>名称</th><th>分类</th><th>档次</th><th>价格</th><th>状态</th><th>操作</th></tr>
            </thead>
            <tbody>
              ${this.data.furniture.map(f => {
                const cat = this.data.categories.find(c => c.id === f.category);
                return `<tr>
                  <td><img src="${f.images[0]}" style="width:60px;height:75px;object-fit:cover;border-radius:4px" alt="${f.name}"></td>
                  <td><strong>${f.name}</strong><br><small style="color:#999">${f.style}</small></td>
                  <td>${cat ? cat.name : f.category}<br><small style="color:#999">${f.subcategory}</small></td>
                  <td>${this.getTierName(f.tier)}</td>
                  <td>¥${f.price.toLocaleString()}</td>
                  <td>${f.featured ? '<span class="admin-badge success">推荐</span>' : '<span class="admin-badge">普通</span>'}</td>
                  <td>
                    <button class="admin-btn-sm" onclick="admin.showFurnitureForm('${f.id}')">编辑</button>
                    <button class="admin-btn-sm danger" onclick="admin.deleteFurniture('${f.id}')">删除</button>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  showFurnitureForm(id) {
    const item = id ? this.getFurnitureById(id) : null;
    this.editingItem = id || null;
    const isNew = !item;

    const modal = document.createElement('div');
    modal.className = 'admin-modal-overlay';
    modal.id = 'furniture-modal';
    modal.innerHTML = `
      <div class="admin-modal">
        <div class="admin-modal-header">
          <h2>${isNew ? '新增家具' : '编辑家具'}</h2>
          <button class="admin-modal-close" onclick="document.getElementById('furniture-modal').remove()">×</button>
        </div>
        <div class="admin-modal-body">
          <div class="form-row">
            <div class="form-group"><label>名称 *</label><input type="text" id="f-name" value="${item?.name || ''}" required></div>
            <div class="form-group">
              <label>分类 *</label>
              <select id="f-category">
                ${this.data.categories.map(c => `<option value="${c.id}" ${item?.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>子分类</label><input type="text" id="f-subcategory" value="${item?.subcategory || ''}" placeholder="如：沙发、茶几"></div>
            <div class="form-group">
              <label>档次 *</label>
              <select id="f-tier">
                <option value="premium" ${item?.tier === 'premium' ? 'selected' : ''}>高端轻奢</option>
                <option value="mid" ${item?.tier === 'mid' ? 'selected' : ''}>中端实用</option>
                <option value="value" ${item?.tier === 'value' ? 'selected' : ''}>高性价比</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>价格（元）*</label><input type="number" id="f-price" value="${item?.price || ''}" min="0"></div>
            <div class="form-group"><label>风格</label><input type="text" id="f-style" value="${item?.style || ''}" placeholder="如：意式极简"></div>
          </div>
          <div class="form-group"><label>材质</label><input type="text" id="f-material" value="${item?.material || ''}" placeholder="如：意大利头层牛皮 + 碳素钢"></div>
          <div class="form-row">
            <div class="form-group"><label>尺寸</label><input type="text" id="f-dimensions" value="${item?.dimensions || ''}" placeholder="如：3200×1000×850mm"></div>
            <div class="form-group"><label>颜色</label><input type="text" id="f-color" value="${item?.color || ''}" placeholder="多个颜色用 / 分隔"></div>
          </div>
          <div class="form-group"><label>结构介绍</label><input type="text" id="f-structure" value="${item?.structure || ''}"></div>
          <div class="form-group"><label>描述</label><textarea id="f-description" rows="3">${item?.description || ''}</textarea></div>
          <div class="form-row">
            <div class="form-group">
              <label>标签（逗号分隔）</label>
              <input type="text" id="f-tags" value="${item?.tags?.join(',') || ''}" placeholder="热销,进口真皮">
            </div>
            <div class="form-group">
              <label>图片URL（每行一个）</label>
              <textarea id="f-images" rows="4">${item?.images?.join('\n') || ''}</textarea>
            </div>
          </div>
          <div class="form-group">
            <label><input type="checkbox" id="f-featured" ${item?.featured ? 'checked' : ''}> 设为首页推荐</label>
          </div>
        </div>
        <div class="admin-modal-footer">
          <button class="admin-btn-outline" onclick="document.getElementById('furniture-modal').remove()">取消</button>
          <button class="admin-btn-primary" onclick="admin.saveFurniture()">${isNew ? '添加' : '保存修改'}</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  saveFurniture() {
    const name = document.getElementById('f-name').value.trim();
    if (!name) { alert('请输入家具名称'); return; }

    const itemData = {
      id: this.editingItem || 'f' + Date.now(),
      name,
      category: document.getElementById('f-category').value,
      subcategory: document.getElementById('f-subcategory').value.trim(),
      tier: document.getElementById('f-tier').value,
      price: parseInt(document.getElementById('f-price').value) || 0,
      style: document.getElementById('f-style').value.trim(),
      material: document.getElementById('f-material').value.trim(),
      dimensions: document.getElementById('f-dimensions').value.trim(),
      color: document.getElementById('f-color').value.trim(),
      structure: document.getElementById('f-structure').value.trim(),
      description: document.getElementById('f-description').value.trim(),
      tags: document.getElementById('f-tags').value.split(',').map(t => t.trim()).filter(Boolean),
      images: document.getElementById('f-images').value.split('\n').map(u => u.trim()).filter(Boolean),
      featured: document.getElementById('f-featured').checked
    };

    if (itemData.images.length === 0) {
      itemData.images = ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=600&fit=crop'];
    }

    if (this.editingItem) {
      const idx = this.data.furniture.findIndex(f => f.id === this.editingItem);
      if (idx !== -1) this.data.furniture[idx] = itemData;
    } else {
      this.data.furniture.push(itemData);
    }

    this.saveData();
    document.getElementById('furniture-modal').remove();
    this.renderFurnitureList(document.getElementById('admin-content'));
    alert(this.editingItem ? '修改成功！' : '添加成功！');
  }

  deleteFurniture(id) {
    if (!confirm('确定删除此家具？此操作不可撤销。')) return;
    this.data.furniture = this.data.furniture.filter(f => f.id !== id);
    // Also remove from packages
    this.data.packages.forEach(p => { p.items = p.items.filter(i => i !== id); });
    this.saveData();
    this.renderFurnitureList(document.getElementById('admin-content'));
  }

  getFurnitureById(id) { return this.data.furniture.find(f => f.id === id); }

  // === CATEGORIES ===
  renderCategories(el) {
    el.innerHTML = `
      <div class="admin-header-bar">
        <h1>分类管理</h1>
        <button class="admin-btn-primary" onclick="admin.showCategoryForm()">+ 新增大分类</button>
      </div>
      <div class="admin-card-grid">
        ${this.data.categories.map(cat => {
          const count = this.data.furniture.filter(f => f.category === cat.id).length;
          return `
          <div class="admin-card">
            <div class="admin-card-header" style="padding-bottom:16px">
              <div style="display:flex;align-items:center;gap:12px">
                <span style="font-size:1.5rem">${cat.icon}</span>
                <div>
                  <h3 style="font-size:1.1rem">${cat.name}</h3>
                  <small style="color:#999">${count} 件家具</small>
                </div>
              </div>
              <div>
                <button class="admin-btn-sm" onclick="admin.showCategoryForm('${cat.id}')">编辑</button>
                <button class="admin-btn-sm danger" onclick="admin.deleteCategory('${cat.id}')">删除</button>
              </div>
            </div>
            <div class="admin-card-body" style="padding-top:0">
              <p style="color:#999;font-size:0.85rem;margin-bottom:12px">${cat.description}</p>
              <div style="display:flex;flex-wrap:wrap;gap:6px">
                ${cat.subcategories.map(s => `<span class="admin-tag">${s}</span>`).join('')}
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  showCategoryForm(id) {
    const cat = id ? this.data.categories.find(c => c.id === id) : null;
    const modal = document.createElement('div');
    modal.className = 'admin-modal-overlay';
    modal.id = 'category-modal';
    modal.innerHTML = `
      <div class="admin-modal">
        <div class="admin-modal-header">
          <h2>${cat ? '编辑分类' : '新增分类'}</h2>
          <button class="admin-modal-close" onclick="document.getElementById('category-modal').remove()">×</button>
        </div>
        <div class="admin-modal-body">
          <div class="form-group"><label>分类ID（英文，如 living）</label><input type="text" id="c-id" value="${cat?.id || ''}" ${cat ? 'readonly' : ''}></div>
          <div class="form-row">
            <div class="form-group"><label>分类名称</label><input type="text" id="c-name" value="${cat?.name || ''}"></div>
            <div class="form-group"><label>图标（Emoji）</label><input type="text" id="c-icon" value="${cat?.icon || ''}"></div>
          </div>
          <div class="form-group"><label>描述</label><input type="text" id="c-desc" value="${cat?.description || ''}"></div>
          <div class="form-group"><label>封面图URL</label><input type="text" id="c-image" value="${cat?.image || ''}"></div>
          <div class="form-group"><label>子分类（每行一个）</label><textarea id="c-subs" rows="6">${cat?.subcategories.join('\n') || ''}</textarea></div>
        </div>
        <div class="admin-modal-footer">
          <button class="admin-btn-outline" onclick="document.getElementById('category-modal').remove()">取消</button>
          <button class="admin-btn-primary" onclick="admin.saveCategory('${id || ''}')">${cat ? '保存' : '添加'}</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  saveCategory(oldId) {
    const id = document.getElementById('c-id').value.trim();
    const name = document.getElementById('c-name').value.trim();
    if (!id || !name) { alert('请填写分类ID和名称'); return; }

    const catData = {
      id,
      name,
      icon: document.getElementById('c-icon').value.trim() || '📦',
      description: document.getElementById('c-desc').value.trim(),
      image: document.getElementById('c-image').value.trim(),
      subcategories: document.getElementById('c-subs').value.split('\n').map(s => s.trim()).filter(Boolean)
    };

    if (oldId) {
      const idx = this.data.categories.findIndex(c => c.id === oldId);
      if (idx !== -1) this.data.categories[idx] = catData;
    } else {
      if (this.data.categories.find(c => c.id === id)) { alert('分类ID已存在'); return; }
      this.data.categories.push(catData);
    }

    this.saveData();
    document.getElementById('category-modal').remove();
    this.renderCategories(document.getElementById('admin-content'));
    alert('保存成功！');
  }

  deleteCategory(id) {
    if (!confirm('确定删除此分类？该分类下的家具不会被删除。')) return;
    this.data.categories = this.data.categories.filter(c => c.id !== id);
    this.saveData();
    this.renderCategories(document.getElementById('admin-content'));
  }

  // === PACKAGES ===
  renderPackages(el) {
    el.innerHTML = `
      <div class="admin-header-bar">
        <h1>方案管理</h1>
        <button class="admin-btn-primary" onclick="admin.showPackageForm()">+ 新建方案</button>
      </div>
      <div class="admin-card-grid">
        ${this.data.packages.map(pkg => {
          const items = pkg.items.map(id => this.getFurnitureById(id)).filter(Boolean);
          const total = items.reduce((s, i) => s + i.price, 0);
          return `
          <div class="admin-card">
            <div class="admin-card-header" style="padding-bottom:16px">
              <div>
                <span class="admin-tag" style="margin-bottom:8px;display:inline-block">${this.getTierName(pkg.tier)}</span>
                <h3>${pkg.name}</h3>
              </div>
              <div>
                <button class="admin-btn-sm" onclick="admin.showPackageForm('${pkg.id}')">编辑</button>
                <button class="admin-btn-sm danger" onclick="admin.deletePackage('${pkg.id}')">删除</button>
              </div>
            </div>
            <div class="admin-card-body" style="padding-top:0">
              <p style="color:#999;font-size:0.85rem;margin-bottom:12px">${pkg.description}</p>
              <div style="display:flex;gap:6px;margin-bottom:12px">
                ${pkg.tags.map(t => `<span class="admin-tag">${t}</span>`).join('')}
              </div>
              <div style="padding-top:12px;border-top:1px solid #f0f0f0">
                <strong>包含 ${items.length} 件家具，合计 ¥${total.toLocaleString()}</strong>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  showPackageForm(id) {
    const pkg = id ? this.data.packages.find(p => p.id === id) : null;

    const modal = document.createElement('div');
    modal.className = 'admin-modal-overlay';
    modal.id = 'package-modal';
    modal.innerHTML = `
      <div class="admin-modal" style="max-width:700px">
        <div class="admin-modal-header">
          <h2>${pkg ? '编辑方案' : '新建方案'}</h2>
          <button class="admin-modal-close" onclick="document.getElementById('package-modal').remove()">×</button>
        </div>
        <div class="admin-modal-body">
          <div class="form-row">
            <div class="form-group"><label>方案名称</label><input type="text" id="p-name" value="${pkg?.name || ''}"></div>
            <div class="form-group">
              <label>所属分类</label>
              <select id="p-category">
                ${this.data.categories.map(c => `<option value="${c.id}" ${pkg?.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>档次</label>
            <select id="p-tier">
              <option value="premium" ${pkg?.tier === 'premium' ? 'selected' : ''}>高端轻奢</option>
              <option value="mid" ${pkg?.tier === 'mid' ? 'selected' : ''}>中端实用</option>
              <option value="value" ${pkg?.tier === 'value' ? 'selected' : ''}>高性价比</option>
            </select>
          </div>
          <div class="form-group"><label>描述</label><textarea id="p-desc" rows="2">${pkg?.description || ''}</textarea></div>
          <div class="form-group"><label>标签（逗号分隔）</label><input type="text" id="p-tags" value="${pkg?.tags?.join(',') || ''}"></div>
          <div class="form-group">
            <label>包含家具（选择）</label>
            <div style="max-height:300px;overflow-y:auto;border:1px solid #eee;padding:12px;border-radius:6px">
              ${this.data.furniture.map(f => `
                <label style="display:flex;align-items:center;gap:8px;padding:6px 0;cursor:pointer">
                  <input type="checkbox" class="pkg-item-check" value="${f.id}" ${pkg?.items?.includes(f.id) ? 'checked' : ''}>
                  <span style="font-size:0.88rem">${f.name}</span>
                  <small style="color:#999;margin-left:auto">¥${f.price.toLocaleString()}</small>
                </label>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="admin-modal-footer">
          <button class="admin-btn-outline" onclick="document.getElementById('package-modal').remove()">取消</button>
          <button class="admin-btn-primary" onclick="admin.savePackage('${id || ''}')">${pkg ? '保存' : '创建'}</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  savePackage(oldId) {
    const name = document.getElementById('p-name').value.trim();
    if (!name) { alert('请输入方案名称'); return; }

    const items = [...document.querySelectorAll('.pkg-item-check:checked')].map(c => c.value);

    const pkgData = {
      id: oldId || 'p' + Date.now(),
      name,
      category: document.getElementById('p-category').value,
      tier: document.getElementById('p-tier').value,
      description: document.getElementById('p-desc').value.trim(),
      tags: document.getElementById('p-tags').value.split(',').map(t => t.trim()).filter(Boolean),
      items
    };

    if (oldId) {
      const idx = this.data.packages.findIndex(p => p.id === oldId);
      if (idx !== -1) this.data.packages[idx] = pkgData;
    } else {
      this.data.packages.push(pkgData);
    }

    this.saveData();
    document.getElementById('package-modal').remove();
    this.renderPackages(document.getElementById('admin-content'));
    alert('保存成功！');
  }

  deletePackage(id) {
    if (!confirm('确定删除此方案？')) return;
    this.data.packages = this.data.packages.filter(p => p.id !== id);
    this.saveData();
    this.renderPackages(document.getElementById('admin-content'));
  }
}

const admin = new AdminApp();
