/**
 * Aplicación Principal - KILLA Joyas Personalizadas
 * Maneja la interfaz de usuario y las interacciones para el catálogo de joyas
 */

class KillaApp {
    constructor() {
        this.currentEditId = null;
        this.searchTimeout = null;
        this.products = [];
        this.filteredProducts = [];
        
        // Inicializar la aplicación cuando el DOM esté listo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    /**
     * Inicializa la aplicación
     */
    async init() {
        console.log('🚀 Inicializando KILLA Joyas Personalizadas...');
        
        // Verificar que Supabase esté disponible
        if (!window.supabaseConnection) {
            this.showNotification('Error: Conexión con Supabase no disponible', 'error');
            return;
        }

        // Configurar event listeners
        this.setupEventListeners();
        
        // Cargar datos iniciales
        await this.loadProducts();
        
        console.log('✅ KILLA App inicializada correctamente');
    }

    /**
     * Configura todos los event listeners
     */
    setupEventListeners() {
        // Formulario principal
        const productForm = document.getElementById('productForm');
        if (productForm) {
            productForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Formulario de edición
        const editForm = document.getElementById('editProductForm');
        if (editForm) {
            editForm.addEventListener('submit', (e) => this.handleEditSubmit(e));
        }

        // Búsqueda
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e));
        }

        // Botón de actualizar tabla
        const refreshBtn = document.getElementById('refreshTable');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.loadProducts());
        }

        // Modales - botones de cerrar
        const closeButtons = document.querySelectorAll('.close');
        closeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.closeModal(e.target.closest('.modal')));
        });

        // Modal de edición - botones
        const cancelEditBtn = document.getElementById('cancelEdit');
        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => this.closeEditModal());
        }

        // Modal de eliminación - botones
        const confirmDeleteBtn = document.getElementById('confirmDelete');
        const cancelDeleteBtn = document.getElementById('cancelDelete');
        
        if (confirmDeleteBtn) {
            confirmDeleteBtn.addEventListener('click', () => this.confirmDelete());
        }
        
        if (cancelDeleteBtn) {
            cancelDeleteBtn.addEventListener('click', () => this.closeDeleteModal());
        }

        // Cerrar modal al hacer click fuera
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target);
            }
        });

        // Tecla ESC para cerrar modales
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    /**
     * Maneja el envío del formulario principal
     */
    async handleFormSubmit(e) {
        e.preventDefault();
        
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        try {
            // Mostrar loading
            submitBtn.innerHTML = '<span class="loading"></span>Registrando...';
            submitBtn.disabled = true;

            // Obtener datos del formulario
            const formData = new FormData(e.target);
            const productData = Object.fromEntries(formData.entries());

            // Crear producto
            const result = await window.supabaseConnection.createProduct(productData);

            if (result.success) {
                this.showNotification(result.message, 'success');
                e.target.reset(); // Limpiar formulario
                await this.loadProducts(); // Recargar tabla
            } else {
                this.showNotification(result.message, 'error');
            }

        } catch (error) {
            console.error('Error en formulario:', error);
            this.showNotification('Error inesperado: ' + error.message, 'error');
        } finally {
            // Restaurar botón
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    /**
     * Maneja el envío del formulario de edición
     */
    async handleEditSubmit(e) {
        e.preventDefault();
        
        if (!this.currentEditId) {
            this.showNotification('Error: ID de producto no válido', 'error');
            return;
        }

        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        try {
            // Mostrar loading
            submitBtn.innerHTML = '<span class="loading"></span>Guardando...';
            submitBtn.disabled = true;

            // Obtener datos del formulario
            const formData = new FormData(e.target);
            const productData = Object.fromEntries(formData.entries());

            // Actualizar producto
            const result = await window.supabaseConnection.updateProduct(this.currentEditId, productData);

            if (result.success) {
                this.showNotification(result.message, 'success');
                this.closeEditModal();
                await this.loadProducts(); // Recargar tabla
            } else {
                this.showNotification(result.message, 'error');
            }

        } catch (error) {
            console.error('Error al actualizar:', error);
            this.showNotification('Error inesperado: ' + error.message, 'error');
        } finally {
            // Restaurar botón
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    /**
     * Maneja la búsqueda de productos
     */
    handleSearch(e) {
        const searchTerm = e.target.value.trim().toLowerCase();
        
        // Debounce para evitar búsquedas excesivas
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            this.filterProducts(searchTerm);
        }, 300);
    }

    /**
     * Filtra los productos según el término de búsqueda
     */
    filterProducts(searchTerm) {
        if (!searchTerm) {
            this.filteredProducts = [...this.products];
        } else {
            this.filteredProducts = this.products.filter(product => {
                const searchText = `${product.nombre} ${product.tipo} ${product.material} ${product.descripcion}`.toLowerCase();
                return searchText.includes(searchTerm);
            });
        }
        
        this.renderTable();
    }

    /**
     * Carga todos los productos de la base de datos
     */
    async loadProducts() {
        const refreshBtn = document.getElementById('refreshTable');
        let originalText = '';
        
        try {
            originalText = refreshBtn ? refreshBtn.innerHTML : 'Actualizar Catálogo';
            
            if (refreshBtn) {
                refreshBtn.innerHTML = '<span class="loading"></span>Cargando...';
                refreshBtn.disabled = true;
            }

            const result = await window.supabaseConnection.getAllProducts();

            if (result.success) {
                this.products = result.data;
                this.filteredProducts = [...this.products];
                this.renderTable();
                
                if (result.count !== undefined) {
                    this.showNotification(`${result.count} joyas cargadas`, 'info');
                }
            } else {
                this.showNotification(result.message, 'error');
                this.products = [];
                this.filteredProducts = [];
                this.renderTable();
            }

        } catch (error) {
            console.error('Error al cargar productos:', error);
            this.showNotification('Error al cargar datos: ' + error.message, 'error');
        } finally {
            if (refreshBtn) {
                refreshBtn.innerHTML = originalText;
                refreshBtn.disabled = false;
            }
        }
    }

    /**
     * Renderiza la tabla de productos
     */
    renderTable() {
        const tableBody = document.getElementById('productsTableBody');
        if (!tableBody) return;

        // Limpiar tabla
        tableBody.innerHTML = '';

        if (this.filteredProducts.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; padding: 40px; color: #666;">
                        <strong>No hay joyas registradas en el catálogo</strong>
                    </td>
                </tr>
            `;
            return;
        }

        // Renderizar filas
        this.filteredProducts.forEach(product => {
            const row = this.createTableRow(product);
            tableBody.appendChild(row);
        });
    }

    /**
     * Crea una fila de la tabla para un producto
     */
    createTableRow(product) {
        const row = document.createElement('tr');
        
        // Formatear fecha
        const fechaRegistro = product.created_at ? 
            new Date(product.created_at).toLocaleDateString('es-ES') : 
            'No especificada';

        // Truncar descripción
        const descripcionCorta = product.descripcion ? 
            (product.descripcion.substring(0, 30) + '...') : 
            'Sin descripción';

        row.innerHTML = `
            <td>${product.id}</td>
            <td>${this.escapeHtml(product.nombre)}</td>
            <td>${this.escapeHtml(product.tipo)}</td>
            <td>${this.escapeHtml(product.material)}</td>
            <td>Bs. ${parseFloat(product.precio).toFixed(2)}</td>
            <td><span class="stock-badge ${product.stock > 0 ? 'in-stock' : 'out-stock'}">${product.stock}</span></td>
            <td title="${this.escapeHtml(product.descripcion)}">${descripcionCorta}</td>
            <td>${fechaRegistro}</td>
            <td>
                <button class="btn btn-edit" onclick="app.editProduct(${product.id})">
                    ✏️ Editar
                </button>
                <button class="btn btn-delete" onclick="app.deleteProduct(${product.id}, '${this.escapeHtml(product.nombre)}')">
                    🗑️ Eliminar
                </button>
            </td>
        `;

        return row;
    }

    /**
     * Abre el modal de edición para un producto
     */
    async editProduct(id) {
        try {
            const result = await window.supabaseConnection.getProductById(id);

            if (result.success && result.data) {
                this.currentEditId = id;
                this.fillEditForm(result.data);
                this.openEditModal();
            } else {
                this.showNotification('Error al cargar datos del producto', 'error');
            }

        } catch (error) {
            console.error('Error al editar producto:', error);
            this.showNotification('Error inesperado: ' + error.message, 'error');
        }
    }

    /**
     * Llena el formulario de edición con los datos del producto
     */
    fillEditForm(product) {
        document.getElementById('editId').value = product.id;
        document.getElementById('editNombre').value = product.nombre;
        document.getElementById('editTipo').value = product.tipo;
        document.getElementById('editMaterial').value = product.material;
        document.getElementById('editPrecio').value = product.precio;
        document.getElementById('editStock').value = product.stock;
        document.getElementById('editDescripcion').value = product.descripcion;
        document.getElementById('editPersonalizacion').value = product.personalizacion || '';
    }

    /**
     * Inicia el proceso de eliminación de un producto
     */
    deleteProduct(id, name) {
        this.currentDeleteId = id;
        document.getElementById('deleteProductName').textContent = `"${name}"`;
        this.openDeleteModal();
    }

    /**
     * Confirma y ejecuta la eliminación
     */
    async confirmDelete() {
        if (!this.currentDeleteId) {
            this.showNotification('Error: ID de producto no válido', 'error');
            return;
        }

        const confirmBtn = document.getElementById('confirmDelete');
        const originalText = confirmBtn.innerHTML;

        try {
            // Mostrar loading
            confirmBtn.innerHTML = '<span class="loading"></span>Eliminando...';
            confirmBtn.disabled = true;

            const result = await window.supabaseConnection.deleteProduct(this.currentDeleteId);

            if (result.success) {
                this.showNotification(result.message, 'success');
                this.closeDeleteModal();
                await this.loadProducts(); // Recargar tabla
            } else {
                this.showNotification(result.message, 'error');
            }

        } catch (error) {
            console.error('Error al eliminar:', error);
            this.showNotification('Error inesperado: ' + error.message, 'error');
        } finally {
            // Restaurar botón
            confirmBtn.innerHTML = originalText;
            confirmBtn.disabled = false;
        }
    }

    /**
     * Abre el modal de edición
     */
    openEditModal() {
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    /**
     * Cierra el modal de edición
     */
    closeEditModal() {
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
            this.currentEditId = null;
        }
    }

    /**
     * Abre el modal de eliminación
     */
    openDeleteModal() {
        const modal = document.getElementById('deleteModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    /**
     * Cierra el modal de eliminación
     */
    closeDeleteModal() {
        const modal = document.getElementById('deleteModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
            this.currentDeleteId = null;
        }
    }

    /**
     * Cierra un modal específico
     */
    closeModal(modal) {
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    /**
     * Cierra todos los modales
     */
    closeAllModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
        document.body.style.overflow = 'auto';
        this.currentEditId = null;
        this.currentDeleteId = null;
    }

    /**
     * Muestra una notificación al usuario
     */
    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (!notification) return;

        // Limpiar clases anteriores
        notification.className = 'notification';
        notification.classList.add(type);
        
        // Establecer mensaje
        notification.textContent = message;
        notification.style.display = 'block';

        // Ocultar después del tiempo configurado
        setTimeout(() => {
            notification.style.display = 'none';
        }, window.APP_CONFIG?.notifications?.duration || 5000);
    }

    /**
     * Escapa HTML para prevenir XSS
     */
    escapeHtml(unsafe) {
        if (typeof unsafe !== 'string') return unsafe;
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}

// Función global para mostrar notificaciones (usada por supabaseConnection)
window.showNotification = function(message, type) {
    if (window.app && typeof window.app.showNotification === 'function') {
        window.app.showNotification(message, type);
    }
};

// Inicializar aplicación
window.app = new KillaApp();