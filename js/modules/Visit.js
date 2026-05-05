export default class Visit {
    constructor(data = {}) {
        this.id = data.id || null;
        this.title = data.title || '';
        this.description = data.description || '';
        this.doctor = data.doctor || '';
        this.fullName = data.fullName || '';
        this.urgency = data.urgency || 'normal';
        this.status = data.status || 'open';
        this.createdAt = data.createdAt || new Date().toISOString();
        this.visitType = data.visitType || 'general';
    }

toggleStatus() {
    this.status = this.status === 'open' ? 'done' : 'open';
}

async onStatusChange(visit) {
    if (!visit || !visit.id) {
        throw new Error('Невірні дані візиту');
    }

    try {
        const updatedVisit = {
            ...visit,
            updatedAt: new Date().toISOString()
        };

        const result = await this.updateVisit(visit.id, updatedVisit);
        
        Object.assign(this, result);
        
        return result;
    } catch (error) {
        console.error('Помилка при зміні статусу:', error);
        throw error;
    }
}

    static getDoctorFields(doctor) {
        const baseFields = `
            <div class="form-group">
                <label for="title">Мета візиту *</label>
                <input type="text" id="title" name="title" required value="${this.title || ''}">
            </div>
            <div class="form-group">
                <label for="description">Короткий опис *</label>
                <textarea id="description" name="description" required>${this.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="fullName">ПІБ *</label>
                <input type="text" id="fullName" name="fullName" required value="${this.fullName || ''}">
            </div>
            <div class="form-group">
                <label for="urgency">Терміновість *</label>
                <select id="urgency" name="urgency" required>
                    <option value="normal" ${this.urgency === 'normal' ? 'selected' : ''}>Звичайна</option>
                    <option value="high" ${this.urgency === 'high' ? 'selected' : ''}>Пріоритетна</option>
                    <option value="low" ${this.urgency === 'low' ? 'selected' : ''}>Невідкладна</option>
                </select>
            </div>
        `;

        let specificFields = '';
        
        switch(doctor) {
            case 'cardiologist':
                specificFields = `
                    <div class="form-row">
                        <div class="form-group">
                            <label for="bloodPressure">Звичайний тиск *</label>
                            <input type="text" id="bloodPressure" name="bloodPressure" required value="${this.bloodPressure || ''}">
                        </div>
                        <div class="form-group">
                            <label for="bmi">Індекс маси тіла *</label>
                            <input type="number" id="bmi" name="bmi" step="0.1" required value="${this.bmi || ''}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="heartDiseases">Перенесені захворювання серцево-судинної системи *</label>
                        <textarea id="heartDiseases" name="heartDiseases" required>${this.heartDiseases || ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label for="age">Вік *</label>
                        <input type="number" id="age" name="age" required value="${this.age || ''}">
                    </div>
                `;
                break;
                
            case 'dentist':
                specificFields = `
                    <div class="form-group">
                        <label for="lastVisit">Дата останнього відвідування *</label>
                        <input type="date" id="lastVisit" name="lastVisit" required value="${this.lastVisit || ''}">
                    </div>
                `;
                break;
                
            case 'therapist':
                specificFields = `
                    <div class="form-group">
                        <label for="age">Вік *</label>
                        <input type="number" id="age" name="age" required value="${this.age || ''}">
                    </div>
                `;
                break;
        }

        return baseFields + specificFields;
    }

    render() {
        const card = document.createElement('div');
        card.className = `visit-card ${this.urgency}`;
        card.dataset.id = this.id;
        card.dataset.status = this.status;
        card.dataset.urgency = this.urgency;

        const urgencyText = {
            'high': 'Високий',
            'normal': 'Нормальний',
            'low': 'Низький'
        }[this.urgency];

        const statusText = this.status === 'open' ? 'Відкрито' : 'Завершено';
        

        card.innerHTML = `
            <div class="visit-card-header">
                <h3 class="visit-card-title">${this.title}</h3>
                <div class="visit-card-actions">
                    <span class="status-badge status-${this.status}">${statusText}</span>
                    <span class="urgency-badge urgency-${this.urgency}">${urgencyText}</span>
                    <button class="btn-delete" title="Видалити">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                            xmlns="http://www.w3.org/2000/svg">
                            <line x1="5" y1="5" x2="19" y2="19"
                            stroke="red" stroke-width="2" stroke-linecap="round"/>
                            <line x1="19" y1="5" x2="5" y2="19"
                            stroke="red" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="visit-card-body">
                <div class="visit-info">
                    <div class="visit-info-item">
                        <span class="visit-info-label">Лікар:</span>
                        <span class="visit-info-value">${this.doctor}</span>
                    </div>
                    <div class="visit-info-item">
                        <span class="visit-info-label">ПІБ:</span>
                        <span class="visit-info-value">${this.fullName}</span>
                    </div>
                    <div class="visit-details" style="display: none;">
                        <div class="visit-info-item">
                            <span class="visit-info-label">Опис:</span>
                            <span class="visit-info-value">${this.description}</span>
                        </div>
                        ${this.getSpecificDetails()}
                    </div>
                </div>
            </div>
            <div class="visit-card-footer">
                <button class="btn btn-secondary btn-show-more">
                    <i class="fas fa-chevron-down"></i> Показати більше
                </button>
                <button class="btn btn-success btn-status">
                    <i class="fas fa-check"></i> Статус
                </button>
                <button class="btn btn-warning btn-edit">
                    <i class="fas fa-edit"></i> Редагувати
                </button>
            </div>
        `;

        const showMoreBtn = card.querySelector('.btn-show-more');
        const detailsSection = card.querySelector('.visit-details');
        const deleteBtn = card.querySelector('.btn-delete');
        const editBtn = card.querySelector('.btn-edit');
        const statusBtn = card.querySelector('.btn-status');
        const statusBadge = card.querySelector('.status-badge');


        showMoreBtn.addEventListener('click', () => {
            const isHidden = detailsSection.style.display === 'none';
            detailsSection.style.display = isHidden ? 'block' : 'none';
            showMoreBtn.innerHTML = isHidden ? 
                '<i class="fas fa-chevron-up"></i> Приховати' : 
                '<i class="fas fa-chevron-down"></i> Показати більше';
        });

        deleteBtn.addEventListener('click', () => this.onDelete?.());
        editBtn.addEventListener('click', () => this.onEdit?.());

        statusBtn.addEventListener('click', () => {
            this.toggleStatus();
            card.dataset.status = this.status;
            const statusText = this.status === 'open' ? 'Відкрито' : 'Завершено';
            statusBadge.textContent = statusText;
            statusBadge.className = `status-badge status-${this.status}`;
            this.onStatusChange(this.status);
        });


        return card;

    }

    getSpecificDetails() {
        let details = '';
        
        switch(this.doctor.toLowerCase()) {
            case 'кардіолог':
            case 'cardiologist':
                details = `
                    <div class="visit-info-item">
                        <span class="visit-info-label">Тиск:</span>
                        <span class="visit-info-value">${this.bloodPressure || 'Не вказано'}</span>
                    </div>
                    <div class="visit-info-item">
                        <span class="visit-info-label">ІМТ:</span>
                        <span class="visit-info-value">${this.bmi || 'Не вказано'}</span>
                    </div>
                    <div class="visit-info-item">
                        <span class="visit-info-label">Захворювання:</span>
                        <span class="visit-info-value">${this.heartDiseases || 'Не вказано'}</span>
                    </div>
                    <div class="visit-info-item">
                        <span class="visit-info-label">Вік:</span>
                        <span class="visit-info-value">${this.age || 'Не вказано'}</span>
                    </div>
                `;
                break;
                
            case 'стоматолог':
            case 'dentist':
                details = `
                    <div class="visit-info-item">
                        <span class="visit-info-label">Останній візит:</span>
                        <span class="visit-info-value">${this.lastVisit || 'Не вказано'}</span>
                    </div>
                `;
                break;
                
            case 'терапевт':
            case 'therapist':
                details = `
                    <div class="visit-info-item">
                        <span class="visit-info-label">Вік:</span>
                        <span class="visit-info-value">${this.age || 'Не вказано'}</span>
                    </div>
                `;
                break;
        }
        
        return details;
    }

    toJSON() {
        const baseData = {
            title: this.title,
            description: this.description,
            doctor: this.doctor,
            fullName: this.fullName,
            urgency: this.urgency,
            status: this.status,
            createdAt: this.createdAt,
            visitType: this.visitType
        };

        if (this.doctor.toLowerCase().includes('кардіолог') || this.doctor.toLowerCase().includes('cardiologist')) {
            Object.assign(baseData, {
                bloodPressure: this.bloodPressure,
                bmi: this.bmi,
                heartDiseases: this.heartDiseases,
                age: this.age
            });
        } else if (this.doctor.toLowerCase().includes('стоматолог') || this.doctor.toLowerCase().includes('dentist')) {
            Object.assign(baseData, {
                lastVisit: this.lastVisit
            });
        } else if (this.doctor.toLowerCase().includes('терапевт') || this.doctor.toLowerCase().includes('therapist')) {
            Object.assign(baseData, {
                age: this.age
            });
        }

        return baseData;
    }
}

