let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
let editingId = null;

document.addEventListener('DOMContentLoaded', () => {
    renderContacts();
    updateStats();
});

function openModal(id = null) {
    editingId = id;
    const modal = document.getElementById('contactModal');
    const modalTitle = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('submitBtn');

    if (id) {
        const contact = contacts.find(c => c.id === id);
        document.getElementById('nameInput').value = contact.name;
        document.getElementById('phoneInput').value = contact.phone;
        document.getElementById('emailInput').value = contact.email;
        document.getElementById('favoriteCheck').checked = contact.isFavorite;
        document.getElementById('emergencyCheck').checked = contact.isEmergency;
        modalTitle.textContent = 'Edit Contact';
        submitBtn.textContent = 'Update Contact';
    } else {
        document.getElementById('nameInput').value = '';
        document.getElementById('phoneInput').value = '';
        document.getElementById('emailInput').value = '';
        document.getElementById('favoriteCheck').checked = false;
        document.getElementById('emergencyCheck').checked = false;
        modalTitle.textContent = 'Add New Contact';
        submitBtn.textContent = 'Add Contact';
    }

    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('contactModal').classList.remove('active');
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[0-9\s\-\+\(\)]+$/;
    return phone === '' || phoneRegex.test(phone);
}

function saveContact() {
    const name = document.getElementById('nameInput').value.trim();
    const phone = document.getElementById('phoneInput').value.trim();
    const email = document.getElementById('emailInput').value.trim();
    const isFavorite = document.getElementById('favoriteCheck').checked;
    const isEmergency = document.getElementById('emergencyCheck').checked;

    if (!name) {
        swal('خطأ', 'الرجاء إدخال الاسم', 'error');
        return;
    }

    if (phone && !isValidPhone(phone)) {
        swal('خطأ', 'رقم الهاتف غير صحيح', 'error');
        return;
    }

    if (email && !isValidEmail(email)) {
        swal('خطأ', 'البريد الإلكتروني غير صحيح', 'error');
        return;
    }

    if (editingId) {
        const contact = contacts.find(c => c.id === editingId);
        contact.name = name;
        contact.phone = phone;
        contact.email = email;
        contact.isFavorite = isFavorite;
        contact.isEmergency = isEmergency;
        swal('نجح', 'تم تحديث جهة الاتصال بنجاح ✓', 'success');
    } else {
        const newContact = {
            id: Date.now(),
            name,
            phone,
            email,
            isFavorite,
            isEmergency
        };
        contacts.push(newContact);
        swal('نجح', 'تم إضافة جهة الاتصال بنجاح ✓', 'success');
    }

    localStorage.setItem('contacts', JSON.stringify(contacts));
    renderContacts();
    updateStats();
    closeModal();
}

function deleteContact(id) {
    swal({
        title: 'هل أنت متأكد؟',
        text: 'هل تريد حذف هذه جهة الاتصال؟',
        icon: 'warning',
        buttons: {
            cancel: 'إلغاء',
            confirm: {
                text: 'حذف',
                className: 'swal-button--danger'
            }
        }
    }).then(willDelete => {
        if (willDelete) {
            contacts = contacts.filter(c => c.id !== id);
            localStorage.setItem('contacts', JSON.stringify(contacts));
            renderContacts();
            updateStats();
            swal('تم', 'تم حذف جهة الاتصال بنجاح ✓', 'success');
        }
    });
}

function toggleFavorite(id) {
    const contact = contacts.find(c => c.id === id);
    contact.isFavorite = !contact.isFavorite;
    localStorage.setItem('contacts', JSON.stringify(contacts));
    renderContacts();
    updateStats();
}

function toggleEmergency(id) {
    const contact = contacts.find(c => c.id === id);
    contact.isEmergency = !contact.isEmergency;
    localStorage.setItem('contacts', JSON.stringify(contacts));
    renderContacts();
    updateStats();
}

function searchContacts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filtered = contacts.filter(c =>
        c.name.toLowerCase().includes(searchTerm) ||
        c.phone.includes(searchTerm) ||
        c.email.toLowerCase().includes(searchTerm)
    );
    renderContactsList(filtered);
}

function renderContacts() {
    renderContactsList(contacts);
    renderFavorites();
    renderEmergency();
}

function renderContactsList(contactsToRender = contacts) {
    const contactsList = document.getElementById('contactsList');

    if (contactsToRender.length === 0) {
        contactsList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-address-book"></i>
                        <p>No contacts found</p>
                        <p style="color: #9ca3af; font-size: 0.875rem;">Click "Add Contact" to get started</p>
                    </div>
                `;
        return;
    }

    contactsList.innerHTML = contactsToRender.map(contact => `
                <div class="contact-card">
                    <div class="contact-info">
                        <h3>${contact.name}</h3>
                        <p><i class="fas fa-phone"></i> ${contact.phone || 'N/A'}</p>
                        <p><i class="fas fa-envelope"></i> ${contact.email || 'N/A'}</p>
                        <div class="contact-badges">
                            ${contact.isFavorite ? '<span class="badge badge-favorite">⭐ Favorite</span>' : ''}
                            ${contact.isEmergency ? '<span class="badge badge-emergency">❤️ Emergency</span>' : ''}
                        </div>
                    </div>
                    <div class="contact-actions">
                        ${contact.phone ? `<a href="tel:${contact.phone}" class="action-btn call" title="Call"><i class="fas fa-phone"></i></a>` : ''}
                        ${contact.email ? `<a href="mailto:${contact.email}" class="action-btn email" title="Email"><i class="fas fa-envelope"></i></a>` : ''}
                        <button class="action-btn favorite ${contact.isFavorite ? 'active' : ''}" onclick="toggleFavorite(${contact.id})" title="Favorite"><i class="fas fa-star"></i></button>
                        <button class="action-btn edit" onclick="openModal(${contact.id})" title="Edit"><i class="fas fa-edit"></i></button>
                        <button class="action-btn delete" onclick="deleteContact(${contact.id})" title="Delete"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
            `).join('');
}

function renderFavorites() {
    const favoritesList = document.getElementById('favoritesList');
    const favorites = contacts.filter(c => c.isFavorite);

    if (favorites.length === 0) {
        favoritesList.innerHTML = '<p class="empty-sidebar">No favorites yet</p>';
        return;
    }

    favoritesList.innerHTML = favorites.map(c => `
                <div class="sidebar-item">${c.name}</div>
            `).join('');
}

function renderEmergency() {
    const emergencyList = document.getElementById('emergencyList');
    const emergencies = contacts.filter(c => c.isEmergency);

    if (emergencies.length === 0) {
        emergencyList.innerHTML = '<p class="empty-sidebar">No emergency contacts</p>';
        return;
    }

    emergencyList.innerHTML = emergencies.map(c => `
                <div class="sidebar-item">${c.name}</div>
            `).join('');
}

function updateStats() {
    const totalCount = contacts.length;
    const favoritesCount = contacts.filter(c => c.isFavorite).length;
    const emergencyCount = contacts.filter(c => c.isEmergency).length;

    document.getElementById('totalCount').textContent = totalCount;
    document.getElementById('favoritesCount').textContent = favoritesCount;
    document.getElementById('emergencyCount').textContent = emergencyCount;
    document.getElementById('contactsText').textContent = totalCount;
}