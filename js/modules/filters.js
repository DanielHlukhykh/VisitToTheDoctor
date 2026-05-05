export class VisitFilters {
    constructor(visits = []) {
        this.visits = visits;
        this.filteredVisits = [...visits];
    }

    setVisits(visits) {
        this.visits = visits;
        this.filteredVisits = [...visits];
    }

    applyFilters(filters = {}) {
        let filtered = [...this.visits];

        // Search filter
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter(visit => 
                visit.title.toLowerCase().includes(searchTerm) ||
                visit.description.toLowerCase().includes(searchTerm) ||
                visit.fullName.toLowerCase().includes(searchTerm)
            );
        }

        // Status filter
        if (filters.status) {
            filtered = filtered.filter(visit => 
                visit.status?.toLowerCase() === filters.status
            );
        }

        // Urgency filter
        if (filters.urgency) {
            filtered = filtered.filter(visit => 
                visit.urgency?.toLowerCase() === filters.urgency
            );
        }

        this.filteredVisits = filtered;
        return this.filteredVisits;
    }

    clearFilters() {
        this.filteredVisits = [...this.visits];
        return this.filteredVisits;
    }

    getFilteredVisits() {
        return this.filteredVisits;
    }
}

export function setupFilters(onFilterChange) {
    const searchInput = document.getElementById('search-input');
    const statusFilter = document.getElementById('status-filter');
    const urgencyFilter = document.getElementById('urgency-filter');
    const clearFiltersBtn = document.getElementById('clear-filters');

    let filters = {
        search: '',
        status: '',
        urgency: ''
    };

    function updateFilters() {
        if (onFilterChange) {
            onFilterChange(filters);
        }
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            filters.search = e.target.value;
            updateFilters();
        });
    }

    if (statusFilter) {
        statusFilter.addEventListener('change', (e) => {
            filters.status = e.target.value;
            updateFilters();
        });
    }

    if (urgencyFilter) {
        urgencyFilter.addEventListener('change', (e) => {
            filters.urgency = e.target.value;
            updateFilters();
        });
    }

    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            filters = {
                search: '',
                status: '',
                urgency: ''
            };
            
            if (searchInput) searchInput.value = '';
            if (statusFilter) statusFilter.value = '';
            if (urgencyFilter) urgencyFilter.value = '';
            
            updateFilters();
        });
    }

    return {
        getFilters: () => filters,
        setFilters: (newFilters) => {
            filters = { ...filters, ...newFilters };
            updateFilters();
        }
    };
}