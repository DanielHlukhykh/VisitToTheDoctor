import Visit from './Visit.js';

export default class VisitDentist extends Visit {
    constructor(data = {}) {
        super(data);
        this.doctor = 'Стоматолог';
        this.visitType = 'dentist';
        this.lastVisit = data.lastVisit || '';
    }

    static getFormFields(visit = null) {
        return `
            <div class="form-group">
                <label for="title">Мета візиту *</label>
                <input type="text" id="title" name="title" required value="${visit?.title || ''}">
            </div>
            <div class="form-group">
                <label for="description">Короткий опис *</label>
                <textarea id="description" name="description" required>${visit?.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="fullName">ПІБ *</label>
                <input type="text" id="fullName" name="fullName" required value="${visit?.fullName || ''}">
            </div>
            <div class="form-group">
                <label for="lastVisit">Дата останнього відвідування *</label>
                <input type="date" id="lastVisit" name="lastVisit" required value="${visit?.lastVisit || ''}">
            </div>
            <div class="form-group">
                <label for="urgency">Терміновість *</label>
                <select id="urgency" name="urgency" required>
                    <option value="normal" ${visit?.urgency === 'normal' ? 'selected' : ''}>Звичайна</option>
                    <option value="high" ${visit?.urgency === 'high' ? 'selected' : ''}>Пріоритетна</option>
                    <option value="low" ${visit?.urgency === 'low' ? 'selected' : ''}>Невідкладна</option>
                </select>
            </div>
        `;
    }
}