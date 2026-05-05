const API_BASE_URL = 'https://ajax.test-danit.com/api/v2/cards';

class ApiService {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('token');
    }

    async login(email, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                throw new Error('Невірний email або пароль');
            }

            const token = await response.text();
            this.setToken(token);
            return token;
        } catch (error) {
            throw error;
        }
    }

    async getAllVisits() {
        if (!this.token) {
            throw new Error('Необхідна авторизація');
        }

        try {
            const response = await fetch(API_BASE_URL, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    this.clearToken();
                    throw new Error('Сесія закінчилася. Будь ласка, увійдіть знову.');
                }
                throw new Error('Помилка завантаження візитів');
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    }

    async createVisit(visitData) {
        if (!this.token) {
            throw new Error('Необхідна авторизація');
        }

        try {
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify(visitData)
            });

            if (!response.ok) {
                throw new Error('Помилка створення візиту');
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    }

    async updateVisit(id, visitData) {
        if (!this.token) {
            throw new Error('Необхідна авторизація');
        }

        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify(visitData)
            });

            if (!response.ok) {
                throw new Error('Помилка оновлення візиту');
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    }

    async deleteVisit(id) {
        if (!this.token) {
            throw new Error('Необхідна авторизація');
        }

        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (!response.ok) {
                throw new Error('Помилка видалення візиту');
            }

            return true;
        } catch (error) {
            throw error;
        }
    }
}

export default new ApiService();