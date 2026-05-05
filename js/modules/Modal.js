export default class Modal {
    constructor(title, content = '') {
        this.title = title;
        this.content = content;
        this.onClose = null;
        this.onSubmit = null;
    }

    open() {
        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        
        modal.innerHTML = `
            <div class="modal-header">
                <h2>${this.title}</h2>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">${this.content}</div>
        `;
        
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
        
        // Add close handlers
        const closeBtn = modal.querySelector('.modal-close');
        closeBtn.addEventListener('click', () => this.close());
        
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.close();
            }
        });
        
        // Add submit handler if form exists
        if (this.onSubmit) {
            const form = modal.querySelector('form');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.onSubmit(e);
                });
            }
        }
        
        // Focus first input
        const firstInput = modal.querySelector('input, select, textarea');
        if (firstInput) {
            firstInput.focus();
        }
        
        this.overlay = overlay;
        this.modal = modal;
    }

    close() {
        if (this.overlay) {
            this.overlay.remove();
            if (this.onClose) {
                this.onClose();
            }
        }
    }

    setContent(content) {
        this.content = content;
        if (this.modal) {
            const body = this.modal.querySelector('.modal-body');
            if (body) {
                body.innerHTML = content;
            }
        }
    }
}