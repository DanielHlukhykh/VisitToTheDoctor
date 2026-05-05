import Modal from './modules/Modal.js';
import Visit from './modules/Visit.js';
import VisitCardiologist from './modules/VisitCardiologist.js';
import VisitDentist from './modules/VisitDentist.js';
import VisitTherapist from './modules/VisitTherapist.js';
import apiService from './modules/api.js';
import { VisitFilters, setupFilters } from './modules/filters.js';

class MedicalVisitsApp {
    constructor() {
        this.allVisits = [];
        this.filters = new VisitFilters();
        this.currentFilters = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkAuth();
    }

    bindEvents() {
        const authBtn = document.getElementById('auth-btn');
        if (authBtn) {
            authBtn.addEventListener('click', () => this.handleAuthButton());
        }
    }

    checkAuth() {
        const token = localStorage.getItem('token');
        if (token) {
            this.updateAuthUI(true);
            this.loadVisits();
        } else {
            this.updateAuthUI(false);
        }
    }

    handleAuthButton() {
        const token = localStorage.getItem('token');
        if (token) {
            this.openCreateVisitModal();
        } else {
            this.openLoginModal();
        }
    }

    updateAuthUI(isAuthenticated) {
        const authBtn = document.getElementById('auth-btn');
        const filtersSection = document.querySelector('.filters-section');
        
        if (authBtn) {
            authBtn.textContent = isAuthenticated ? 'Створити візит' : 'Вхід';
            authBtn.className = 'btn btn-primary';
        }
        
        if (filtersSection) {
            filtersSection.style.display = isAuthenticated ? 'block' : 'none';
        }
    }

    openLoginModal() {
        const modal = new Modal('Вхід до системи');
        
        modal.content = `
            <form id="login-form">
                <div class="form-group">
                    <label for="email">Email *</label>
                    <input type="email" id="email" name="email" required placeholder="Введіть ваш email">
                </div>
                <div class="form-group">
                    <label for="password">Пароль *</label>
                    <input type="password" id="password" name="password" required placeholder="Введіть ваш пароль">
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-primary">Увійти</button>
                </div>
            </form>
        `;

        modal.onSubmit = async (e) => {
            e.preventDefault();
            const form = e.target;
            const email = form.email.value;
            const password = form.password.value;

            try {
                await apiService.login(email, password);
                modal.close();
                this.updateAuthUI(true);
                this.loadVisits();
            } catch (error) {
                alert(error.message);
            }
        };

        modal.open();
    }

    openCreateVisitModal(visitToEdit = null) {
        const isEditMode = !!visitToEdit;
        const modal = new Modal(isEditMode ? 'Редагувати візит' : 'Створити візит');
        
        let formContent = `
            <form id="visit-form">
                <div class="form-group">
                    <label for="doctor">Лікар *</label>
                    <select id="doctor" name="doctor" required ${isEditMode ? 'disabled' : ''}>
                        <option value="">Оберіть лікаря</option>
                        <option value="cardiologist" ${visitToEdit?.doctor === 'Кардіолог' ? 'selected' : ''}>Кардіолог</option>
                        <option value="dentist" ${visitToEdit?.doctor === 'Стоматолог' ? 'selected' : ''}>Стоматолог</option>
                        <option value="therapist" ${visitToEdit?.doctor === 'Терапевт' ? 'selected' : ''}>Терапевт</option>
                    </select>
                </div>
                <div id="doctor-fields">
                    ${visitToEdit ? this.getDoctorFields(visitToEdit.doctor, visitToEdit) : ''}
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-primary">
                        ${isEditMode ? 'Оновити' : 'Створити'}
                    </button>
                    <button type="button" class="btn btn-secondary" id="cancel-btn">Скасувати</button>
                </div>
            </form>
        `;

        modal.content = formContent;
        
        modal.onSubmit = async (e) => {
            e.preventDefault();
            const form = e.target;
            const formData = new FormData(form);
            const visitData = Object.fromEntries(formData.entries());
            visitData.status = 'open';

            const doctorMap = {
                'cardiologist': 'Кардіолог',
                'dentist': 'Стоматолог',
                'therapist': 'Терапевт'
            };
            
            visitData.doctor = doctorMap[visitData.doctor] || visitData.doctor;
            
            try {
                if (isEditMode) {
                    const updatedVisit = await apiService.updateVisit(visitToEdit.id, visitData);
                    this.updateVisitInList(updatedVisit);
                } else {
                    console.log('visitData', visitData);
                    const newVisit = await apiService.createVisit(visitData);
                    this.addVisitToList(newVisit);
                }
                modal.close();
            } catch (error) {
                alert(error.message);
            }
        };

        modal.open();

        const doctorSelect = document.getElementById('doctor');
        const doctorFields = document.getElementById('doctor-fields');
        
        if (doctorSelect && !isEditMode) {
            doctorSelect.addEventListener('change', (e) => {
                const doctor = e.target.value;
                doctorFields.innerHTML = this.getDoctorFields(doctor);
            });
        }

        // Add cancel button handler
        const cancelBtn = document.getElementById('cancel-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => modal.close());
        }
    }

    getDoctorFields(doctor, visit = null) {
        switch(doctor) {
            case 'cardiologist':
            case 'Кардіолог':
                return VisitCardiologist.getFormFields(visit);
            case 'dentist':
            case 'Стоматолог':
                return VisitDentist.getFormFields(visit);
            case 'therapist':
            case 'Терапевт':
                return VisitTherapist.getFormFields(visit);
            default:
                return '<p>Оберіть лікаря, щоб продовжити</p>';
        }
    }

    async loadVisits() {
        try {
            const visitsData = await apiService.getAllVisits();
            this.allVisits = visitsData;
            this.filters.setVisits(this.allVisits);
            this.renderVisits(this.allVisits);
            this.setupFilters();
        } catch (error) {
            console.error('Помилка завантаження візитів:', error);
            if (error.message.includes('Сесія')) {
                this.logout();
            }
        }
    }

    setupFilters() {
        this.currentFilters = setupFilters((filters) => {
            const filtered = this.filters.applyFilters(filters);
            this.renderVisits(filtered);
        });
    }

    renderVisits(visits) {
        const visitsList = document.getElementById('visits-list');
        const emptyState = document.getElementById('empty');
        
        if (!visitsList) return;
        
        visitsList.innerHTML = '';
        
        if (visits.length === 0) {
            emptyState.style.display = 'block';
            return;
        }
        
        emptyState.style.display = 'none';
        
        visits.forEach(visitData => {
            let visit;
            
            switch(visitData.visitType || visitData.doctor?.toLowerCase()) {
                case 'cardiologist':
                case 'кардіолог':
                    visit = new VisitCardiologist(visitData);
                    break;
                case 'dentist':
                case 'стоматолог':
                    visit = new VisitDentist(visitData);
                    break;
                case 'therapist':
                case 'терапевт':
                    visit = new VisitTherapist(visitData);
                    break;
                default:
                    visit = new Visit(visitData);
            }
            
            visit.onDelete = () => this.deleteVisit(visit.id);
            visit.onEdit = () => this.openCreateVisitModal(visit);
            
            const cardElement = visit.render();
            visitsList.appendChild(cardElement);
        });
    }

    addVisitToList(visitData) {
        this.allVisits.push(visitData);
        this.filters.setVisits(this.allVisits);
        
        const filters = this.currentFilters?.getFilters() || {};
        const filtered = this.filters.applyFilters(filters);
        this.renderVisits(filtered);
    }

    updateVisitInList(updatedVisit) {
        const index = this.allVisits.findIndex(v => v.id === updatedVisit.id);
        if (index !== -1) {
            this.allVisits[index] = updatedVisit;
            this.filters.setVisits(this.allVisits);
            
            const filters = this.currentFilters?.getFilters() || {};
            const filtered = this.filters.applyFilters(filters);
            this.renderVisits(filtered);
        }
    }
    

    async deleteVisit(id) {
        if (!confirm('Ви впевнені, що хочете видалити цей візит?')) {
            return;
        }

        try {
            await apiService.deleteVisit(id);
            this.allVisits = this.allVisits.filter(visit => visit.id !== id);
            this.filters.setVisits(this.allVisits);
            
            const filters = this.currentFilters?.getFilters() || {};
            const filtered = this.filters.applyFilters(filters);
            this.renderVisits(filtered);
        } catch (error) {
            alert(error.message);
        }
    }

    logout() {
        apiService.clearToken();
        this.updateAuthUI(false);
        this.allVisits = [];
        this.renderVisits([]);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MedicalVisitsApp();
});