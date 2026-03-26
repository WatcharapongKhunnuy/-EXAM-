document.addEventListener('DOMContentLoaded', () => {
    const state = {
        user: null,
        activeSection: 'dashboard',
        data: { owners: [], ponds: [], species: [], feeding: [], stats: {}, vendors: [] },
        charts: { profitLoss: null }
    };

    const endpointMap = {
        'owner': '/owners',
        'pond': '/ponds',
        'species': '/species',
        'feeding': '/feeding',
        'water': '/water',
        'purchase': '/purchase',
        'sale': '/sale',
        'vendor': '/vendors'
    };

    const elements = {
        loginSection: document.getElementById('login-section'),
        registerSection: document.getElementById('register-section'),
        appContainer: document.getElementById('app-container'),
        loginForm: document.getElementById('login-form'),
        registerForm: document.getElementById('register-form'),
        navLinks: document.querySelectorAll('.nav-link'),
        sections: document.querySelectorAll('.section'),
        sectionTitle: document.getElementById('section-title'),
        logoutBtn: document.getElementById('logout-btn'),
        currentDate: document.getElementById('current-date'),
        mainModal: document.getElementById('main-modal'),
        modalForm: document.getElementById('modal-form'),
        modalFormBody: document.getElementById('modal-form-body'),
        modalTitle: document.getElementById('modal-title'),
        pondDetailModal: document.getElementById('pond-detail-modal'),
        ownerDetailModal: document.getElementById('owner-detail-modal'),
        globalSearch: document.getElementById('global-search'),
        searchContainer: document.getElementById('search-section'),
        addBtns: document.querySelectorAll('.add-btn')
    };

    // --- Authentication ---
    document.getElementById('toggle-register')?.addEventListener('click', (e) => { e.preventDefault(); elements.loginSection.style.display = 'none'; elements.registerSection.style.display = 'flex'; });
    document.getElementById('toggle-login')?.addEventListener('click', (e) => { e.preventDefault(); elements.registerSection.style.display = 'none'; elements.loginSection.style.display = 'flex'; });

    elements.loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const role = document.getElementById('login-role').value;
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        try {
            const res = await api.post('/auth/login', { username, password, role });
            if (res.success) {
                state.user = res.user;
                renderUserInfo();
                updateUIForRole(state.user.role);
                switchSection('dashboard');
                elements.loginSection.style.display = 'none';
                elements.appContainer.style.display = 'flex';
            } else { alert(res.message); }
        } catch (err) { alert('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง'); }
    });

    elements.registerForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            full_name: document.getElementById('reg-fullname').value,
            role: document.getElementById('reg-role').value,
            username: document.getElementById('reg-username').value,
            password: document.getElementById('reg-password').value
        };
        const res = await api.post('/auth/register', data);
        if (res.success) { alert(res.message); elements.registerSection.style.display = 'none'; elements.loginSection.style.display = 'flex'; }
        else { alert(res.message); }
    });

    elements.logoutBtn?.addEventListener('click', () => { window.location.reload(); });

    function renderUserInfo() {
        if (!state.user) return;
        document.getElementById('user-display-name').textContent = state.user.full_name;
        document.getElementById('user-role-label').textContent = state.user.role.toUpperCase();
        document.getElementById('user-avatar').textContent = (state.user.username || 'U').charAt(0).toUpperCase();
    }

    // --- Navigation ---
    function switchSection(sectionId) {
        state.activeSection = sectionId;
        elements.navLinks.forEach(l => l.classList.remove('active'));
        document.querySelector(`.nav-link[data-section="${sectionId}"]`)?.classList.add('active');
        elements.sections.forEach(s => s.classList.remove('active'));
        const target = document.getElementById(`${sectionId}-section`);
        if (target) target.classList.add('active');
        
        // Update Title
        const link = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
        if (link) elements.sectionTitle.textContent = link.textContent.replace(/[^\w\s\u0E00-\u0E7F]/g, '').trim();

        elements.searchContainer.style.display = ['owners-overview', 'ponds', 'owners', 'vendors'].includes(sectionId) ? 'block' : 'none';
        loadSectionData(sectionId);
    }

    elements.navLinks.forEach(link => { link.addEventListener('click', () => switchSection(link.getAttribute('data-section'))); });

    // --- API & Core Logic ---
    const api = {
        async get(ep) { const r = await fetch(`/api${ep}`); return await r.json(); },
        async post(ep, d) { const r = await fetch(`/api${ep}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); return await r.json(); },
        async put(ep, d) { const r = await fetch(`/api${ep}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); return await r.json(); },
        async delete(ep) { const r = await fetch(`/api${ep}`, { method: 'DELETE' }); return await r.json(); }
    };

    async function loadSectionData(sectionId) {
        switch(sectionId) {
            case 'dashboard': await loadDashboard(); break;
            case 'owners-overview': await loadOwnersOverview(); break;
            case 'owners': await loadOwnersList(); break;
            case 'ponds': await loadPondsList(); break;
            case 'species': await loadSpeciesList(); break;
            case 'feeding': await loadFeedingList(); break;
            case 'water': await loadWaterList(); break;
            case 'vendors': await loadVendorsList(); break;
            case 'trading': await loadTradingData(); break;
            case 'reports': await loadReportsData(); break;
        }
    }

    const translateStatus = (s) => {
        const map = { 'active': 'เปิดใช้งาน', 'maintenance': 'ปิดปรับปรุง', 'suspended': 'ปิดพักบ่อ' };
        return map[s] || s;
    };

    async function loadDashboard() {
        const stats = await api.get('/dashboard/stats');
        if (stats.success) {
            document.getElementById('stat-owners').textContent = stats.data?.total_owners || 0;
            document.getElementById('stat-ponds').textContent = stats.data?.total_ponds || 0;
            document.getElementById('stat-fish').textContent = (stats.data?.total_fish || 0).toLocaleString();
            document.getElementById('stat-revenue').textContent = (stats.data?.total_revenue || 0).toLocaleString();
        }
        const pl = await api.get('/dashboard/profit-loss');
        if (pl.success) updateChart(pl.data);
        const ponds = await api.get('/ponds');
        if (ponds.success) {
            document.querySelector('#recent-activities-table tbody').innerHTML = ponds.data.slice(0, 5).map(p => `<tr><td><b>${p.pond_name}</b></td><td><span class="status-badge status-${p.status}">${translateStatus(p.status)}</span></td></tr>`).join('');
        }
    }

    async function loadOwnersOverview() {
        const res = await api.get('/owners');
        if (res.success) {
            state.data.owners = res.data;
            renderOwnerCards(res.data);
        }
    }

    function renderOwnerCards(data) {
        document.getElementById('owners-cards-grid').innerHTML = data.map(o => `<div class="owner-card" onclick="showOwnerDetail(${o.owner_id})"><div style="font-size:2rem; margin-bottom:1rem;">👤</div><h3>${o.owner_name}</h3><p>📞 ${o.phone_number || '-'}</p></div>`).join('');
    }

    window.showOwnerDetail = async (id) => {
        const owner = state.data.owners.find(o => o.owner_id === id);
        if (!owner) return;
        elements.ownerDetailModal.style.display = 'flex';
        document.getElementById('owner-detail-name').textContent = `กระชังของ ${owner.owner_name}`;
        const ponds = await api.get('/ponds');
        const filtered = (ponds.data || []).filter(p => p.owner_id === id);
        document.getElementById('owner-detail-content').innerHTML = `<div class="stats-grid">${filtered.length ? filtered.map(p => `<div class="card" style="border-top: 4px solid var(--success)"><h4>${p.pond_name}</h4><p style="font-size:0.8rem; margin-top:0.5rem">📍 ${p.location}</p><button class="btn btn-primary btn-sm" style="margin-top:1.5rem; width:100%" onclick="showPondDetail(${p.pond_id})">ดูรายละเอียด</button></div>`).join('') : '<p>ยังไม่มีกระชัง</p>'}</div>`;
    };

    window.showPondDetail = async (id) => {
        elements.pondDetailModal.style.display = 'flex';
        const [pond, inv, water, feed] = await Promise.all([ api.get(`/ponds/${id}`), api.get(`/ponds/${id}/inventory`), api.get(`/water/pond/${id}`), api.get(`/feeding/pond/${id}`) ]);
        if (pond.success) {
            const p = pond.data;
            document.getElementById('detail-pond-name').textContent = p.pond_name;
            document.getElementById('detail-owner-name').textContent = p.owner_name;
            document.getElementById('detail-owner-phone').textContent = p.phone_number || '-';
            document.getElementById('detail-location').textContent = p.location;
            document.getElementById('detail-capacity').textContent = `${p.capacity} ตัว`;
        }
        document.getElementById('detail-inventory-list').innerHTML = (inv.data || []).map(i => `<div class="inventory-item" style="display:flex; justify-content:space-between; padding:0.5rem; background:white; margin-bottom:0.5rem; border-radius:12px; border:1px solid var(--border)"><span>${i.species_name}</span><b>${i.current_quantity} ตัว</b></div>`).join('') || '<p>ไม่มีสัตว์น้ำในกระชัง</p>';
        document.getElementById('detail-water-body').innerHTML = (water.data || []).map(w => `<tr><td>${new Date(w.record_date).toLocaleDateString('th-TH')}</td><td>${w.temperature}</td><td>${w.ph_level}</td><td>${w.salinity}</td></tr>`).join('') || '<tr><td colspan="4" style="text-align:center">ไม่มีข้อมูล</td></tr>';
        document.getElementById('detail-feeding-body').innerHTML = (feed.data || []).map(f => {
            let stage = f.feed_stage === 'Nursing' ? 'ปลาตัวเล็ก' : f.feed_stage === 'Growing' ? 'ปลารุ่น' : f.feed_stage === 'Finishing' ? 'ปลาขุน' : f.feed_stage;
            return `<tr><td>${new Date(f.feeding_date).toLocaleDateString('th-TH')}</td><td>${f.feed_quantity}</td><td>${(f.feed_quantity * f.feed_cost).toLocaleString()} (${stage})</td></tr>`;
        }).join('') || '<tr><td colspan="3" style="text-align:center">ไม่มีข้อมูล</td></tr>';
    };

    // --- Modal & Forms ---
    window.openModal = async (title, type, id = null) => {
        elements.modalTitle.textContent = title;
        elements.modalForm.setAttribute('data-type', type);
        if (id) elements.modalForm.setAttribute('data-id', id); else elements.modalForm.removeAttribute('data-id');
        await renderFormFields(type, id);
        elements.mainModal.style.display = 'flex';
    };

    async function renderFormFields(type, id) {
        let html = '', item = null;
        if (id) { 
            const endpoint = endpointMap[type] || `/${type}`;
            const res = await api.get(`${endpoint}/${id}`);
            if (res.success) item = res.data;
        }

        const [ponds, species, vendors, owners] = await Promise.all([
            api.get('/ponds'), api.get('/species'), api.get('/vendors'), api.get('/owners')
        ]);

        if (type === 'owner') {
            html = `
                <div class="form-group"><label>ชื่อ-นามสกุล</label><input type="text" name="owner_name" value="${item?.owner_name || ''}" required></div>
                <div class="form-group"><label>เบอร์โทร</label><input type="text" name="phone_number" value="${item?.phone_number || ''}"></div>
                <div class="form-group"><label>ที่อยู่</label><textarea name="address" class="input-with-icon" style="padding-left:1rem !important; height:100px;">${item?.address || ''}</textarea></div>`;
        } else if (type === 'vendor') {
            html = `
                <div class="form-group"><label>ชื่อคู่ค้า</label><input type="text" name="vendor_name" value="${item?.vendor_name || ''}" required></div>
                <div class="form-group"><label>เบอร์โทร</label><input type="text" name="phone_number" value="${item?.phone_number || ''}"></div>
                <div class="form-group"><label>ที่อยู่</label><textarea name="address" class="input-with-icon" style="padding-left:1rem !important; height:100px;">${item?.address || ''}</textarea></div>`;
        } else if (type === 'pond') {
            html = `
                <div class="form-group"><label>ชื่อกระชัง</label><input type="text" name="pond_name" value="${item?.pond_name || ''}" required></div>
                <div class="form-group"><label>เจ้าของ</label><select name="owner_id">${(owners.data || []).map(o=>`<option value="${o.owner_id}" ${item?.owner_id == o.owner_id ? 'selected' : ''}>${o.owner_name}</option>`).join('')}</select></div>
                <div class="form-group"><label>สถานที่</label><input type="text" name="location" value="${item?.location || ''}" required></div>
                <div class="form-group"><label>ความจุ (ตัว)</label><input type="number" name="capacity" value="${item?.capacity || ''}"></div>
                <div class="form-group"><label>สถานะ</label><select name="status"><option value="active" ${item?.status === 'active' ? 'selected' : ''}>เปิดใช้งาน</option><option value="suspended" ${item?.status === 'suspended' ? 'selected' : ''}>ปิดพักบ่อ</option><option value="maintenance" ${item?.status === 'maintenance' ? 'selected' : ''}>ปิดปรับปรุง</option></select></div>`;
        } else if (type === 'species') {
            html = `
                <div class="form-group"><label>ชื่อสายพันธุ์</label><input type="text" name="species_name" value="${item?.species_name || ''}" required></div>
                <div class="form-group"><label>Temp ต่ำสุด</label><input type="number" step="0.1" name="min_temp" value="${item?.min_temp || ''}"></div>
                <div class="form-group"><label>Temp สูงสุด</label><input type="number" step="0.1" name="max_temp" value="${item?.max_temp || ''}"></div>
                <div class="form-group"><label>pH ต่ำสุด</label><input type="number" step="0.1" name="min_ph" value="${item?.min_ph || ''}"></div>
                <div class="form-group"><label>pH สูงสุด</label><input type="number" step="0.1" name="max_ph" value="${item?.max_ph || ''}"></div>`;
        } else if (type === 'feeding') {
            html = `
                <div class="form-group"><label>กระชัง</label><select name="pond_id">${(ponds.data || []).map(p=>`<option value="${p.pond_id}">${p.pond_name}</option>`).join('')}</select></div>
                <div class="form-group"><label>วันที่</label><input type="date" name="feeding_date" value="${new Date().toISOString().split('T')[0]}" required></div>
                <div class="form-group"><label>ระยะการเลี้ยง</label><select name="feed_stage"><option value="Nursing">ปลาตัวเล็ก (Nursing)</option><option value="Growing">ปลารุ่น (Growing)</option><option value="Finishing">ปลาขุน (Finishing)</option></select></div>
                <div class="form-group"><label>ปริมาณ (กก.)</label><input type="number" step="0.1" name="feed_quantity" required></div>
                <div class="form-group"><label>ราคาอาหาร (บาท/กก.)</label><input type="number" step="0.1" name="feed_cost" required></div>`;
        } else if (type === 'water') {
            html = `
                <div class="form-group"><label>กระชัง</label><select name="pond_id">${(ponds.data || []).map(p=>`<option value="${p.pond_id}">${p.pond_name}</option>`).join('')}</select></div>
                <div class="form-group"><label>อุณหภูมิ (°C)</label><input type="number" step="0.1" name="temperature" required></div>
                <div class="form-group"><label>ระดับ pH</label><input type="number" step="0.1" name="ph_level" required></div>
                <div class="form-group"><label>ความเค็ม (ppt)</label><input type="number" step="0.1" name="salinity"></div>
                <div class="form-group"><label>ความกระด้าง</label><input type="number" step="0.1" name="hardness"></div>
                <div class="form-group"><label>หมายเหตุ</label><input type="text" name="notes"></div>`;
        } else if (type === 'purchase') {
            html = `
                <div class="form-group"><label>กระชัง</label><select name="pond_id">${(ponds.data || []).map(p=>`<option value="${p.pond_id}">${p.pond_name}</option>`).join('')}</select></div>
                <div class="form-group"><label>คู่ค้า/แหล่งที่มา</label><select name="vendor_id">${(vendors.data || []).map(v=>`<option value="${v.vendor_id}">${v.vendor_name}</option>`).join('')}</select></div>
                <div class="form-group"><label>สายพันธุ์</label><select name="species_id">${(species.data || []).map(s=>`<option value="${s.species_id}">${s.species_name}</option>`).join('')}</select></div>
                <div class="form-group"><label>วันที่ซื้อ</label><input type="date" name="purchase_date" value="${new Date().toISOString().split('T')[0]}" required></div>
                <div class="form-group"><label>จำนวน (ตัว)</label><input type="number" name="quantity" required></div>
                <div class="form-group"><label>ราคาต่อหน่วย</label><input type="number" step="0.01" name="price_per_unit" required></div>
                <div class="form-group"><label>ขนาด (ซม.)</label><input type="text" name="size"></div>`;
        } else if (type === 'sale') {
            html = `
                <div class="form-group"><label>กระชัง</label><select name="pond_id">${(ponds.data || []).map(p=>`<option value="${p.pond_id}">${p.pond_name}</option>`).join('')}</select></div>
                <div class="form-group"><label>ลูกค้า/ผู้ซื้อ</label><select name="vendor_id">${(vendors.data || []).map(v=>`<option value="${v.vendor_id}">${v.vendor_name}</option>`).join('')}</select></div>
                <div class="form-group"><label>สายพันธุ์</label><select name="species_id">${(species.data || []).map(s=>`<option value="${s.species_id}">${s.species_name}</option>`).join('')}</select></div>
                <div class="form-group"><label>วันที่ขาย</label><input type="date" name="sale_date" value="${new Date().toISOString().split('T')[0]}" required></div>
                <div class="form-group"><label>จำนวนที่ขาย (ตัว)</label><input type="number" name="quantity_sold" required></div>
                <div class="form-group"><label>ราคาขายต่อหน่วย</label><input type="number" step="0.01" name="price_per_unit" required></div>
                <div class="form-group"><label>น้ำหนักรวม (กก.)</label><input type="number" step="0.1" name="weight_total"></div>`;
        }
        elements.modalFormBody.innerHTML = html;
    }

    elements.modalForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const type = elements.modalForm.getAttribute('data-type'), id = elements.modalForm.getAttribute('data-id');
        const formData = new FormData(elements.modalForm);
        const data = Object.fromEntries(formData.entries());
        
        // Convert numbers
        for (let key in data) {
            if (data[key] === '') data[key] = null;
            else if (!isNaN(data[key]) && key !== 'phone_number') data[key] = Number(data[key]);
        }

        const endpoint = endpointMap[type] || `/${type}`;
        const res = id ? await api.put(`${endpoint}/${id}`, data) : await api.post(endpoint, data);
        
        if (res.success) { 
            elements.mainModal.style.display = 'none'; 
            loadSectionData(state.activeSection); 
            if (state.activeSection === 'dashboard') loadDashboard();
        } else { alert(res.message); }
    });

    window.deleteData = async (type, id) => { 
        if (confirm('ยืนยันการลบข้อมูลนี้?')) { 
            const endpoint = endpointMap[type] || `/${type}`;
            const res = await api.delete(`${endpoint}/${id}`); 
            if (res.success) loadSectionData(state.activeSection); 
            else alert(res.message);
        } 
    };

    // --- List Loaders ---
    async function loadPondsList() { 
        const res = await api.get('/ponds'); 
        if (res.success) {
            state.data.ponds = res.data;
            renderPondsTable(res.data);
        }
    }

    function renderPondsTable(data) {
        document.querySelector('#ponds-table tbody').innerHTML = (data || []).map(p => `<tr><td><b>${p.pond_name}</b></td><td>${p.owner_name}</td><td>${(p.capacity || 0).toLocaleString()}</td><td><span class="status-badge status-${p.status}">${translateStatus(p.status)}</span></td><td><button class="btn btn-sm btn-primary" onclick="showPondDetail(${p.pond_id})">🔍</button> <button class="btn btn-sm btn-secondary" onclick="openModal('แก้ไขกระชัง', 'pond', ${p.pond_id})">✎</button> <button class="btn btn-sm btn-danger" onclick="deleteData('pond', ${p.pond_id})">ลบ</button></td></tr>`).join('') || '<tr><td colspan="5" style="text-align:center">ยังไม่มีข้อมูลกระชัง</td></tr>';
    }

    async function loadOwnersList() { 
        const res = await api.get('/owners'); 
        if (res.success) {
            state.data.owners = res.data;
            renderOwnersTable(res.data);
        }
    }

    function renderOwnersTable(data) {
        document.querySelector('#owners-table tbody').innerHTML = (data || []).map(o => `<tr><td>${o.owner_name}</td><td>${o.phone_number || '-'}</td><td>${o.address || '-'}</td><td><button class="btn btn-sm btn-secondary" onclick="openModal('แก้ไขเจ้าของ', 'owner', ${o.owner_id})">✎</button> <button class="btn btn-sm btn-danger" onclick="deleteData('owner', ${o.owner_id})">ลบ</button></td></tr>`).join('') || '<tr><td colspan="4" style="text-align:center">ยังไม่มีข้อมูลเจ้าของ</td></tr>';
    }

    async function loadVendorsList() { 
        const res = await api.get('/vendors'); 
        if (res.success) {
            state.data.vendors = res.data;
            renderVendorsTable(res.data);
        }
    }

    function renderVendorsTable(data) {
        document.querySelector('#vendors-table tbody').innerHTML = (data || []).map(v => `<tr><td>${v.vendor_name}</td><td>${v.phone_number || '-'}</td><td>${v.address || '-'}</td><td><button class="btn btn-sm btn-secondary" onclick="openModal('แก้ไขคู่ค้า', 'vendor', ${v.vendor_id})">✎</button> <button class="btn btn-sm btn-danger" onclick="deleteData('vendor', ${v.vendor_id})">ลบ</button></td></tr>`).join('') || '<tr><td colspan="4" style="text-align:center">ยังไม่มีข้อมูลคู่ค้า</td></tr>';
    }

    async function loadSpeciesList() { 
        const res = await api.get('/species'); 
        document.querySelector('#species-table tbody').innerHTML = (res.data || []).map(s => `<tr><td><b>${s.species_name}</b></td><td>${s.min_temp || '-'}-${s.max_temp || '-'}</td><td>${s.min_ph || '-'}-${s.max_ph || '-'}</td><td><button class="btn btn-sm btn-secondary" onclick="openModal('แก้ไขสายพันธุ์', 'species', ${s.species_id})">✎</button> <button class="btn btn-sm btn-danger" onclick="deleteData('species', ${s.species_id})">ลบ</button></td></tr>`).join('') || '<tr><td colspan="4" style="text-align:center">ยังไม่มีข้อมูลสายพันธุ์</td></tr>'; 
    }

    async function loadWaterList() { 
        const res = await api.get('/water'); 
        document.querySelector('#water-table tbody').innerHTML = (res.data || []).map(w => `<tr><td>${w.pond_name}</td><td>${new Date(w.record_date).toLocaleDateString('th-TH')}</td><td>${w.temperature}</td><td>${w.ph_level}</td><td><button class="btn btn-sm btn-danger" onclick="deleteData('water', ${w.log_id})">ลบ</button></td></tr>`).join('') || '<tr><td colspan="5" style="text-align:center">ยังไม่มีบันทึกคุณภาพน้ำ</td></tr>'; 
    }

    async function loadFeedingList() { 
        const res = await api.get('/feeding'); 
        document.querySelector('#feeding-table tbody').innerHTML = (res.data || []).map(f => `<tr><td>${f.pond_name}</td><td>${new Date(f.feeding_date).toLocaleDateString('th-TH')}</td><td>${f.feed_quantity}</td><td>${(f.feed_quantity * f.feed_cost).toLocaleString()}</td><td><button class="btn btn-sm btn-danger" onclick="deleteData('feeding', ${f.feeding_id})">ลบ</button></td></tr>`).join('') || '<tr><td colspan="5" style="text-align:center">ยังไม่มีบันทึกการให้อาหาร</td></tr>'; 
    }

    async function loadTradingData() { 
        const [p, s] = await Promise.all([api.get('/purchase'), api.get('/sale')]); 
        document.querySelector('#purchase-table tbody').innerHTML = (p.data || []).map(x => `<tr><td>${x.pond_name}</td><td>${x.species_name}</td><td>${(x.quantity || 0).toLocaleString()} ตัว</td></tr>`).join('') || '<tr><td colspan="3" style="text-align:center">ไม่มีประวัติการซื้อ</td></tr>'; 
        document.querySelector('#sale-table tbody').innerHTML = (s.data || []).map(x => `<tr><td>${x.pond_name}</td><td>${x.species_name}</td><td>${(x.quantity_sold || 0).toLocaleString()} ตัว</td></tr>`).join('') || '<tr><td colspan="3" style="text-align:center">ไม่มีประวัติการขาย</td></tr>'; 
    }

    async function loadReportsData() { 
        const res = await api.get('/dashboard/profit-loss'); 
        if (res.success) {
            document.querySelector('#profit-loss-table tbody').innerHTML = res.data.map(r => `<tr><td><b>${r.pond_name}</b></td><td>${((r.purchase_cost || 0) + (r.feed_cost || 0)).toLocaleString()}</td><td>${(r.total_revenue || 0).toLocaleString()}</td><td style="color:${r.profit_loss >= 0 ? 'var(--success)' : 'var(--danger)'}"><b>${(r.profit_loss || 0).toLocaleString()}</b></td></tr>`).join('') || '<tr><td colspan="4" style="text-align:center">ยังไม่มีข้อมูลรายงาน</td></tr>';
        }
    }

    function updateChart(data) {
        const ctx = document.getElementById('profitLossChart')?.getContext('2d');
        if (!ctx) return;
        if (state.charts.profitLoss) state.charts.profitLoss.destroy();
        state.charts.profitLoss = new Chart(ctx, { 
            type: 'bar', 
            data: { 
                labels: (data || []).map(d=>d.pond_name), 
                datasets: [
                    { label: 'ต้นทุนรวม (บาท)', data: (data || []).map(d=>(d.purchase_cost || 0) + (d.feed_cost || 0)), backgroundColor: '#94a3b8', borderRadius: 8 }, 
                    { label: 'รายได้รวม (บาท)', data: (data || []).map(d=>d.total_revenue || 0), backgroundColor: '#0284c7', borderRadius: 8 }
                ] 
            }, 
            options: { 
                responsive: true, 
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { font: { family: 'Sarabun', weight: 'bold' } } } },
                scales: { y: { beginAtZero: true, grid: { color: '#f1f5f9' } }, x: { grid: { display: false } } }
            } 
        });
    }

    // --- Search Functionality ---
    elements.globalSearch?.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        if (state.activeSection === 'owners-overview') {
            const filtered = state.data.owners.filter(o => o.owner_name.toLowerCase().includes(term) || (o.phone_number && o.phone_number.includes(term)));
            renderOwnerCards(filtered);
        } else if (state.activeSection === 'ponds') {
            const filtered = state.data.ponds.filter(p => p.pond_name.toLowerCase().includes(term) || p.owner_name.toLowerCase().includes(term) || p.location.toLowerCase().includes(term));
            renderPondsTable(filtered);
        } else if (state.activeSection === 'owners') {
            const filtered = state.data.owners.filter(o => o.owner_name.toLowerCase().includes(term) || (o.phone_number && o.phone_number.includes(term)) || (o.address && o.address.toLowerCase().includes(term)));
            renderOwnersTable(filtered);
        } else if (state.activeSection === 'vendors') {
            const filtered = state.data.vendors.filter(v => v.vendor_name.toLowerCase().includes(term) || (v.phone_number && v.phone_number.includes(term)) || (v.address && v.address.toLowerCase().includes(term)));
            renderVendorsTable(filtered);
        }
    });

    function updateUIForRole(role) {
        document.querySelectorAll('.nav-link').forEach(item => {
            const sec = item.getAttribute('data-section');
            if (!sec) return;
            const common = ['dashboard', 'owners-overview', 'trading'], 
                  ownerPlus = [...common, 'ponds', 'feeding', 'water', 'reports', 'species'], 
                  adminPlus = [...ownerPlus, 'owners', 'vendors'];
            
            item.style.display = 'none';
            if (role === 'admin') item.style.display = 'flex';
            else if (role === 'owner' && ownerPlus.includes(sec)) item.style.display = 'flex';
            else if (['vendor', 'trader'].includes(role) && common.includes(sec)) item.style.display = 'flex';
        });
    }

    elements.addBtns.forEach(btn => btn.addEventListener('click', () => openModal('เพิ่มข้อมูลใหม่', btn.getAttribute('data-type'))));
    document.querySelectorAll('.close-modal, .close-modal-btn').forEach(btn => btn.addEventListener('click', () => { elements.pondDetailModal.style.display = 'none'; elements.ownerDetailModal.style.display = 'none'; elements.mainModal.style.display = 'none'; }));
    elements.currentDate.textContent = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
});
