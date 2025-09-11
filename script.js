// Task Management System
class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.currentSort = 'created';
        this.searchQuery = '';
        this.editingTaskId = null;
        this.timers = new Map();
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadTheme();
        this.renderTasks();
        this.updateStats();
        this.checkNotificationPermission();
        this.generateAISuggestions();
        this.checkOverdueTasks();
        this.setupMobileOptimizations();
        this.setupElectronIntegration();
        
        // Check for overdue tasks every minute
        setInterval(() => this.checkOverdueTasks(), 60000);
    }

    bindEvents() {
        // Task input
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        document.getElementById('taskInput').addEventListener('input', (e) => this.handleAutoComplete(e));

        // Controls
        document.getElementById('searchInput').addEventListener('input', (e) => this.handleSearch(e));
        document.getElementById('statusFilter').addEventListener('change', (e) => this.handleFilter(e));
        document.getElementById('sortBy').addEventListener('change', (e) => this.handleSort(e));

        // Theme
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Export/Import
        document.getElementById('seedDemoBtn').addEventListener('click', () => this.seedDemoData());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportTasks());
        document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
        document.getElementById('importFile').addEventListener('change', (e) => this.importTasks(e));

        // Modal
        document.querySelector('.close-btn').addEventListener('click', () => this.closeModal());
        document.getElementById('saveEditBtn').addEventListener('click', () => this.saveEdit());
        document.getElementById('cancelEditBtn').addEventListener('click', () => this.closeModal());
        
        // Confirmation Modal
        document.getElementById('confirmYes').addEventListener('click', () => this.handleConfirm(true));
        document.getElementById('confirmNo').addEventListener('click', () => this.handleConfirm(false));

        // Notifications
        document.getElementById('enableNotifications')?.addEventListener('click', () => this.requestNotificationPermission());
        document.getElementById('dismissBanner')?.addEventListener('click', () => this.dismissNotificationBanner());
    }

    // Task CRUD Operations
    addTask() {
        const title = document.getElementById('taskInput').value.trim();
        const category = document.getElementById('categorySelect').value;
        const priority = document.getElementById('prioritySelect').value;
        const dueDate = document.getElementById('dueDateInput').value;

        if (!title) {
            this.showNotification('Please enter a task title', 'error');
            return;
        }

        const task = {
            id: Date.now().toString(),
            title,
            category,
            priority,
            dueDate: dueDate || null,
            completed: false,
            createdAt: new Date().toISOString(),
            timeSpent: 0
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.clearInputs();
        this.generateAISuggestions();
        
        this.showNotification('Task added successfully!', 'success');
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        this.editingTaskId = id;
        document.getElementById('editTaskTitle').value = task.title;
        document.getElementById('editCategory').value = task.category;
        document.getElementById('editPriority').value = task.priority;
        document.getElementById('editDueDate').value = task.dueDate || '';
        
        this.showModal();
    }

    saveEdit() {
        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (!task) return;

        const title = document.getElementById('editTaskTitle').value.trim();
        if (!title) {
            this.showNotification('Please enter a task title', 'error');
            return;
        }

        task.title = title;
        task.category = document.getElementById('editCategory').value;
        task.priority = document.getElementById('editPriority').value;
        task.dueDate = document.getElementById('editDueDate').value || null;

        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.closeModal();
        
        this.showNotification('Task updated successfully!', 'success');
    }

    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.generateAISuggestions();
            
            this.showNotification('Task deleted successfully!', 'success');
        }
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            if (task.completed) {
                task.completedAt = new Date().toISOString();
                this.stopTimer(id);
            }
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.generateAISuggestions();
        }
    }

    // Timer functionality
    toggleTimer(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task || task.completed) return;

        if (this.timers.has(id)) {
            this.stopTimer(id);
        } else {
            this.startTimer(id);
        }
    }

    startTimer(id) {
        const startTime = Date.now();
        const timer = setInterval(() => {
            const task = this.tasks.find(t => t.id === id);
            if (task) {
                task.timeSpent = (task.timeSpent || 0) + 1;
                this.updateTimerDisplay(id, task.timeSpent);
            }
        }, 60000); // Update every minute

        this.timers.set(id, { timer, startTime });
        this.updateTimerButton(id, true);
    }

    stopTimer(id) {
        const timerData = this.timers.get(id);
        if (timerData) {
            clearInterval(timerData.timer);
            const task = this.tasks.find(t => t.id === id);
            if (task) {
                const additionalTime = Math.floor((Date.now() - timerData.startTime) / 60000);
                task.timeSpent = (task.timeSpent || 0) + additionalTime;
            }
            this.timers.delete(id);
            this.updateTimerButton(id, false);
            this.saveTasks();
            this.updateStats();
        }
    }

    updateTimerDisplay(id, timeSpent) {
        const hours = Math.floor(timeSpent / 60);
        const minutes = timeSpent % 60;
        const display = `${hours}h ${minutes}m`;
        
        const taskElement = document.querySelector(`[data-task-id="${id}"] .time-spent`);
        if (taskElement) {
            taskElement.textContent = display;
        }
    }

    updateTimerButton(id, isActive) {
        const button = document.querySelector(`[data-task-id="${id}"] .timer-btn`);
        if (button) {
            button.textContent = isActive ? 'Stop' : 'Start';
            button.classList.toggle('active', isActive);
        }
    }

    // Filtering and Sorting
    handleSearch(e) {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderTasks();
    }

    handleFilter(e) {
        this.currentFilter = e.target.value;
        this.renderTasks();
    }

    handleSort(e) {
        this.currentSort = e.target.value;
        this.renderTasks();
    }

    getFilteredTasks() {
        let filtered = [...this.tasks];

        // Apply search filter
        if (this.searchQuery) {
            filtered = filtered.filter(task => 
                task.title.toLowerCase().includes(this.searchQuery) ||
                task.category.toLowerCase().includes(this.searchQuery)
            );
        }

        // Apply status filter
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(task => 
                this.currentFilter === 'completed' ? task.completed : !task.completed
            );
        }

        // Apply sorting
        filtered.sort((a, b) => {
            switch (this.currentSort) {
                case 'priority':
                    const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                case 'dueDate':
                    if (!a.dueDate && !b.dueDate) return 0;
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                case 'category':
                    return a.category.localeCompare(b.category);
                default: // created
                    return new Date(b.createdAt) - new Date(a.createdAt);
            }
        });

        return filtered;
    }

    // Rendering
    renderTasks() {
        const tasksList = document.getElementById('tasksList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            tasksList.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        tasksList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');

        // Bind task-specific events
        filteredTasks.forEach(task => {
            const taskElement = document.querySelector(`[data-task-id="${task.id}"]`);
            
            taskElement.querySelector('.task-checkbox').addEventListener('change', () => this.toggleTask(task.id));
            taskElement.querySelector('.edit-btn').addEventListener('click', () => this.editTask(task.id));
            taskElement.querySelector('.delete-btn').addEventListener('click', () => this.deleteTask(task.id));
            taskElement.querySelector('.timer-btn').addEventListener('click', () => this.toggleTimer(task.id));
        });
    }

    createTaskHTML(task) {
        const dueDate = task.dueDate ? new Date(task.dueDate) : null;
        const isOverdue = dueDate && dueDate < new Date() && !task.completed;
        const timeSpent = task.timeSpent || 0;
        const hours = Math.floor(timeSpent / 60);
        const minutes = timeSpent % 60;
        const isTimerActive = this.timers.has(task.id);

        return `
            <div class="task-item ${task.completed ? 'completed' : ''} priority-${task.priority.toLowerCase()}" 
                 data-task-id="${task.id}" role="listitem">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                       aria-label="Mark task as ${task.completed ? 'incomplete' : 'complete'}">
                
                <div class="task-content">
                    <div class="task-title">${task.title}</div>
                    <div class="task-meta">
                        <span class="task-category category-${task.category.toLowerCase()}">${task.category}</span>
                        <span class="priority">Priority: ${task.priority}</span>
                        ${dueDate ? `<span class="due-date ${isOverdue ? 'overdue' : ''}">
                            Due: ${dueDate.toLocaleDateString()}
                        </span>` : ''}
                        <span class="time-spent">Time: ${hours}h ${minutes}m</span>
                    </div>
                </div>
                
                <div class="task-actions">
                    ${!task.completed ? `<button class="timer-btn ${isTimerActive ? 'active' : ''}" 
                        aria-label="${isTimerActive ? 'Stop' : 'Start'} timer">
                        ${isTimerActive ? 'Stop' : 'Start'}
                    </button>` : ''}
                    <button class="task-btn edit-btn" aria-label="Edit task">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="task-btn delete-btn" aria-label="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const totalTime = this.tasks.reduce((sum, task) => sum + (task.timeSpent || 0), 0);
        const hours = Math.floor(totalTime / 60);
        const minutes = totalTime % 60;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;
        document.getElementById('totalTime').textContent = `${hours}h ${minutes}m`;
    }

    // AI Suggestions
    generateAISuggestions() {
        const suggestions = [];
        const categories = [...new Set(this.tasks.map(t => t.category))];
        const incompleteTasks = this.tasks.filter(t => !t.completed);
        
        // Suggest based on patterns
        if (incompleteTasks.length > 5) {
            suggestions.push("Consider breaking down large tasks into smaller ones");
        }
        
        if (categories.includes('Health') && !this.tasks.some(t => t.category === 'Health' && !t.completed)) {
            suggestions.push("Add a health-related task for today");
        }
        
        if (this.tasks.filter(t => t.priority === 'High' && !t.completed).length > 3) {
            suggestions.push("Focus on completing high-priority tasks first");
        }

        // Motivational messages
        const motivationalMessages = [
            "Great job staying organized! 🎯",
            "One task at a time leads to success! 💪",
            "You're building great productivity habits! ⭐",
            "Keep up the momentum! 🚀"
        ];

        if (this.tasks.filter(t => t.completed).length > 0) {
            suggestions.push(motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]);
        }

        this.renderSuggestions(suggestions);
    }

    renderSuggestions(suggestions) {
        const container = document.getElementById('aiSuggestions');
        
        if (suggestions.length === 0) {
            container.innerHTML = '<p>Start adding tasks to get personalized suggestions!</p>';
            return;
        }

        container.innerHTML = suggestions.map(suggestion => 
            `<div class="suggestion-item">${suggestion}</div>`
        ).join('');
    }

    handleAutoComplete(e) {
        const value = e.target.value.toLowerCase();
        const suggestions = document.getElementById('suggestions');
        
        const commonTasks = [
            'Review emails', 'Attend meeting', 'Complete project', 'Exercise',
            'Buy groceries', 'Call doctor', 'Study for exam', 'Clean house',
            'Pay bills', 'Plan vacation', 'Write report', 'Update resume'
        ];

        const matches = commonTasks.filter(task => 
            task.toLowerCase().includes(value) && value.length > 1
        );

        suggestions.innerHTML = matches.map(match => 
            `<option value="${match}"></option>`
        ).join('');
    }

    // Theme Management
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        const icon = document.querySelector('#themeToggle i');
        icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        const icon = document.querySelector('#themeToggle i');
        icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    // Data Management
    seedDemoData() {
        if (this.tasks.length > 0 && !confirm('This will add demo tasks to your existing list. Continue?')) {
            return;
        }

        const demoTasks = [
            {
                id: 'demo-1',
                title: 'Review project proposal',
                category: 'Work',
                priority: 'High',
                dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16), // Tomorrow
                completed: false,
                createdAt: new Date().toISOString(),
                timeSpent: 45
            },
            {
                id: 'demo-2',
                title: 'Morning workout routine',
                category: 'Health',
                priority: 'Medium',
                dueDate: null,
                completed: true,
                createdAt: new Date(Date.now() - 86400000).toISOString(), // Yesterday
                completedAt: new Date().toISOString(),
                timeSpent: 30
            },
            {
                id: 'demo-3',
                title: 'Buy groceries for the week',
                category: 'Shopping',
                priority: 'Medium',
                dueDate: new Date(Date.now() + 172800000).toISOString().slice(0, 16), // Day after tomorrow
                completed: false,
                createdAt: new Date().toISOString(),
                timeSpent: 0
            },
            {
                id: 'demo-4',
                title: 'Study JavaScript fundamentals',
                category: 'Study',
                priority: 'High',
                dueDate: null,
                completed: false,
                createdAt: new Date().toISOString(),
                timeSpent: 120
            },
            {
                id: 'demo-5',
                title: 'Call dentist for appointment',
                category: 'Personal',
                priority: 'Low',
                dueDate: new Date(Date.now() + 259200000).toISOString().slice(0, 16), // 3 days from now
                completed: false,
                createdAt: new Date().toISOString(),
                timeSpent: 0
            },
            {
                id: 'demo-6',
                title: 'Complete quarterly report',
                category: 'Work',
                priority: 'High',
                dueDate: new Date(Date.now() - 86400000).toISOString().slice(0, 16), // Yesterday (overdue)
                completed: false,
                createdAt: new Date(Date.now() - 172800000).toISOString(),
                timeSpent: 90
            }
        ];

        this.tasks = [...this.tasks, ...demoTasks];
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.generateAISuggestions();
        
        this.showNotification('Demo data added successfully!', 'success');
    }

    exportTasks() {
        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `primetask-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Tasks exported successfully!', 'success');
    }

    importTasks(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedTasks = JSON.parse(event.target.result);
                
                if (Array.isArray(importedTasks)) {
                    this.tasks = [...this.tasks, ...importedTasks];
                    this.saveTasks();
                    this.renderTasks();
                    this.updateStats();
                    this.generateAISuggestions();
                    
                    this.showNotification(`Imported ${importedTasks.length} tasks successfully!`, 'success');
                } else {
                    throw new Error('Invalid file format');
                }
            } catch (error) {
                this.showNotification('Error importing tasks. Please check the file format.', 'error');
            }
        };
        
        reader.readAsText(file);
        e.target.value = ''; // Reset file input
    }

    // Notifications
    checkNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            document.getElementById('notificationBanner').style.display = 'block';
        }
    }

    requestNotificationPermission() {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                this.showNotification('Notifications enabled!', 'success');
            }
            this.dismissNotificationBanner();
        });
    }

    dismissNotificationBanner() {
        document.getElementById('notificationBanner').style.display = 'none';
    }

    checkOverdueTasks() {
        if ('Notification' in window && Notification.permission === 'granted') {
            const now = new Date();
            const overdueTasks = this.tasks.filter(task => 
                !task.completed && 
                task.dueDate && 
                new Date(task.dueDate) < now
            );

            overdueTasks.forEach(task => {
                new Notification('Task Overdue!', {
                    body: `"${task.title}" was due ${new Date(task.dueDate).toLocaleDateString()}`,
                    icon: '/favicon.ico'
                });
            });
        }
    }

    // Modal Management
    showModal() {
        document.getElementById('editModal').style.display = 'block';
        document.getElementById('editModal').setAttribute('aria-hidden', 'false');
        document.getElementById('editTaskTitle').focus();
    }

    closeModal() {
        document.getElementById('editModal').style.display = 'none';
        document.getElementById('editModal').setAttribute('aria-hidden', 'true');
        this.editingTaskId = null;
    }

    // Utility Methods
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    clearInputs() {
        document.getElementById('taskInput').value = '';
        document.getElementById('dueDateInput').value = '';
        document.getElementById('categorySelect').selectedIndex = 0;
        document.getElementById('prioritySelect').selectedIndex = 0;
    }

    showNotification(message, type = 'info') {
        // Simple notification system - could be enhanced with a toast library
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Mobile-responsive positioning
        const isMobile = window.innerWidth <= 768;
        notification.style.cssText = `
            position: fixed;
            ${isMobile ? 'top: 10px; left: 10px; right: 10px;' : 'top: 20px; right: 20px;'}
            padding: 1rem;
            border-radius: 0.5rem;
            color: white;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            text-align: center;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#4f46e5'};
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    setupMobileOptimizations() {
        // Prevent zoom on input focus for iOS
        if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
            const inputs = document.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                input.addEventListener('focus', () => {
                    if (input.style.fontSize !== '16px') {
                        input.style.fontSize = '16px';
                    }
                });
            });
        }

        // Add touch feedback for buttons
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => {
            button.addEventListener('touchstart', () => {
                button.style.transform = 'scale(0.95)';
            });
            
            button.addEventListener('touchend', () => {
                setTimeout(() => {
                    button.style.transform = '';
                }, 100);
            });
        });

        // Handle orientation change
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.renderTasks();
                this.updateStats();
            }, 100);
        });

        // Optimize modal for mobile
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.addEventListener('touchmove', (e) => {
                if (e.target === modal) {
                    e.preventDefault();
                }
            });
        }
    }

    setupElectronIntegration() {
        // Check if running in Electron
        if (typeof window.electronAPI !== 'undefined') {
            // Setup menu shortcuts
            window.electronAPI.onNewTask(() => {
                document.getElementById('taskInput').focus();
            });

            window.electronAPI.onExportTasks(() => {
                this.exportTasksElectron();
            });

            window.electronAPI.onImportTasks(() => {
                this.importTasksElectron();
            });

            window.electronAPI.onToggleTheme(() => {
                this.toggleTheme();
            });

            // Override export/import for native dialogs
            document.getElementById('exportBtn').onclick = () => this.exportTasksElectron();
            document.getElementById('importBtn').onclick = () => this.importTasksElectron();
            // Keep demo data button as is for Electron
        }
    }

    async exportTasksElectron() {
        if (typeof window.electronAPI === 'undefined') {
            return this.exportTasks();
        }

        try {
            const dataStr = JSON.stringify(this.tasks, null, 2);
            const result = await window.electronAPI.saveFile(dataStr);
            if (result.success) {
                this.showNotification('Tasks exported successfully!', 'success');
            }
        } catch (error) {
            this.showNotification('Export failed: ' + error.message, 'error');
        }
    }

    async importTasksElectron() {
        if (typeof window.electronAPI === 'undefined') {
            return document.getElementById('importFile').click();
        }

        try {
            const result = await window.electronAPI.loadFile();
            if (result.success && result.data) {
                const importedTasks = JSON.parse(result.data);
                
                if (Array.isArray(importedTasks)) {
                    this.tasks = [...this.tasks, ...importedTasks];
                    this.saveTasks();
                    this.renderTasks();
                    this.updateStats();
                    this.generateAISuggestions();
                    
                    this.showNotification(`Imported ${importedTasks.length} tasks successfully!`, 'success');
                } else {
                    throw new Error('Invalid file format');
                }
            }
        } catch (error) {
            this.showNotification('Import failed: ' + error.message, 'error');
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
});

// Service Worker for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(error => console.log('SW registration failed'));
    });
}