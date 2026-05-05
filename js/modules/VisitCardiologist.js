import Visit from './Visit.js';

export default class VisitCardiologist extends Visit {
    constructor(data = {}) {
        super(data);
        this.doctor = 'Кардіолог';
        this.visitType = 'cardiologist';
        this.bloodPressure = data.bloodPressure || '';
        this.bmi = data.bmi || '';
        this.heartDiseases = data.heartDiseases || '';
        this.age = data.age || '';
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
            <div class="form-row">
                <div class="form-group">
                    <label for="bloodPressure">Звичайний тиск *</label>
                    <input type="text" id="bloodPressure" name="bloodPressure" required value="${visit?.bloodPressure || ''}">
                </div>
                <div class="form-group">
                    <label for="bmi">Індекс маси тіла *</label>
                    <input type="number" id="bmi" name="bmi" step="0.1" required value="${visit?.bmi || ''}">
                </div>
            </div>
            <div class="form-group">
                <label for="heartDiseases">Перенесені захворювання серцево-судинної системи *</label>
                <textarea id="heartDiseases" name="heartDiseases" required>${visit?.heartDiseases || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="age">Вік *</label>
                    <input type="number" id="age" name="age" required value="${visit?.age || ''}">
                </div>
                <div class="form-group">
                    <label for="urgency">Терміновість *</label>
                    <select id="urgency" name="urgency" required>
                        <option value="normal" ${visit?.urgency === 'normal' ? 'selected' : ''}>Звичайна</option>
                        <option value="high" ${visit?.urgency === 'high' ? 'selected' : ''}>Пріоритетна</option>
                        <option value="low" ${visit?.urgency === 'low' ? 'selected' : ''}>Невідкладна</option>
                    </select>
                </div>
            </div>
        `;
    }
}