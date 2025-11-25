/**
 * Módulo de conexión y operaciones con localStorage
 * KILLA Joyas Personalizadas - Proporciona funciones CRUD para productos
 * Versión sin Supabase usando localStorage
 */

class SupabaseConnection {
    constructor() {
        this.isInitialized = false;
        this.storageKey = 'killa_productos';
        this.initializeConnection();
    }

    /**
     * Inicializa la conexión con localStorage
     */
    initializeConnection() {
        try {
            // Inicializar almacenamiento si no existe
            if (!localStorage.getItem(this.storageKey)) {
                localStorage.setItem(this.storageKey, JSON.stringify([]));
            }

            this.isInitialized = true;
            console.log('✅ Almacenamiento local inicializado correctamente');
            
        } catch (error) {
            console.error('❌ Error al inicializar almacenamiento:', error);
            this.showNotification('Error: ' + error.message, 'error');
        }
    }

    /**
     * Obtiene los datos del almacenamiento
     */
    getStorageData() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error al leer almacenamiento:', error);
            return [];
        }
    }

    /**
     * Guarda los datos en el almacenamiento
     */
    saveStorageData(data) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (error) {
            console.error('Error al guardar almacenamiento:', error);
        }
    }

    /**
     * Obtiene todos los productos
     * @returns {Promise<Object>} Resultado de la consulta
     */
    async getAllProducts() {
        try {
            if (!this.isInitialized) {
                throw new Error('Almacenamiento no inicializado');
            }

            const data = this.getStorageData();
            
            return {
                success: true,
                data: data || [],
                count: data.length,
                message: 'Datos obtenidos correctamente'
            };

        } catch (error) {
            console.error('❌ Error al obtener productos:', error);
            return {
                success: false,
                data: [],
                error: error.message,
                message: 'Error al cargar los datos'
            };
        }
    }

    /**
     * Obtiene un producto por ID
     * @param {number} id - ID del producto
     * @returns {Promise<Object>} Resultado de la consulta
     */
    async getProductById(id) {
        try {
            if (!this.isInitialized) {
                throw new Error('Almacenamiento no inicializado');
            }

            const data = this.getStorageData();
            const product = data.find(p => p.id === id);

            if (!product) {
                throw new Error('Producto no encontrado');
            }

            return {
                success: true,
                data: product,
                message: 'Producto encontrado'
            };

        } catch (error) {
            console.error('❌ Error al obtener producto:', error);
            return {
                success: false,
                data: null,
                error: error.message,
                message: 'Error al buscar el producto'
            };
        }
    }

    /**
     * Busca productos por término de búsqueda
     * @param {string} searchTerm - Término de búsqueda
     * @returns {Promise<Object>} Resultado de la consulta
     */
    async searchProducts(searchTerm) {
        try {
            if (!this.isInitialized) {
                throw new Error('Almacenamiento no inicializado');
            }

            const data = this.getStorageData();
            const searchLower = searchTerm.toLowerCase();
            
            const filtered = data.filter(product => 
                product.nombre.toLowerCase().includes(searchLower) ||
                product.tipo.toLowerCase().includes(searchLower) ||
                product.material.toLowerCase().includes(searchLower) ||
                product.descripcion.toLowerCase().includes(searchLower)
            );

            return {
                success: true,
                data: filtered,
                message: `Se encontraron ${filtered.length} resultados`
            };

        } catch (error) {
            console.error('❌ Error en búsqueda:', error);
            return {
                success: false,
                data: [],
                error: error.message,
                message: 'Error en la búsqueda'
            };
        }
    }

    /**
     * Crea un nuevo producto
     * @param {Object} productData - Datos del producto
     * @returns {Promise<Object>} Resultado de la operación
     */
    async createProduct(productData) {
        try {
            if (!this.isInitialized) {
                throw new Error('Almacenamiento no inicializado');
            }

            // Validar datos antes de enviar
            const validationResult = this.validateProductData(productData);
            if (!validationResult.isValid) {
                throw new Error(validationResult.message);
            }

            const data = this.getStorageData();
            
            // Generar nuevo ID
            const newId = data.length > 0 ? Math.max(...data.map(p => p.id)) + 1 : 1;
            
            // Crear nuevo producto
            const newProduct = {
                id: newId,
                nombre: productData.nombre.trim(),
                tipo: productData.tipo.trim(),
                material: productData.material.trim(),
                precio: parseFloat(productData.precio),
                stock: parseInt(productData.stock),
                descripcion: productData.descripcion.trim(),
                personalizacion: productData.personalizacion?.trim() || null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            // Agregar al almacenamiento
            data.push(newProduct);
            this.saveStorageData(data);

            return {
                success: true,
                data: newProduct,
                message: '✨ Joya registrada exitosamente'
            };

        } catch (error) {
            console.error('❌ Error al crear producto:', error);
            return {
                success: false,
                data: null,
                error: error.message,
                message: 'Error al registrar la joya: ' + error.message
            };
        }
    }

    /**
     * Actualiza un producto existente
     * @param {number} id - ID del producto
     * @param {Object} productData - Datos actualizados
     * @returns {Promise<Object>} Resultado de la operación
     */
    async updateProduct(id, productData) {
        try {
            if (!this.isInitialized) {
                throw new Error('Almacenamiento no inicializado');
            }

            // Validar datos antes de enviar
            const validationResult = this.validateProductData(productData);
            if (!validationResult.isValid) {
                throw new Error(validationResult.message);
            }

            const data = this.getStorageData();
            const productIndex = data.findIndex(p => p.id === id);

            if (productIndex === -1) {
                throw new Error('Producto no encontrado para actualizar');
            }

            // Actualizar producto
            data[productIndex] = {
                ...data[productIndex],
                nombre: productData.nombre.trim(),
                tipo: productData.tipo.trim(),
                material: productData.material.trim(),
                precio: parseFloat(productData.precio),
                stock: parseInt(productData.stock),
                descripcion: productData.descripcion.trim(),
                personalizacion: productData.personalizacion?.trim() || null,
                updated_at: new Date().toISOString()
            };

            this.saveStorageData(data);

            return {
                success: true,
                data: data[productIndex],
                message: '💎 Joya actualizada exitosamente'
            };

        } catch (error) {
            console.error('❌ Error al actualizar producto:', error);
            return {
                success: false,
                data: null,
                error: error.message,
                message: 'Error al actualizar la joya: ' + error.message
            };
        }
    }

    /**
     * Elimina un producto
     * @param {number} id - ID del producto
     * @returns {Promise<Object>} Resultado de la operación
     */
    async deleteProduct(id) {
        try {
            if (!this.isInitialized) {
                throw new Error('Almacenamiento no inicializado');
            }

            const data = this.getStorageData();
            const productIndex = data.findIndex(p => p.id === id);

            if (productIndex === -1) {
                throw new Error('Producto no encontrado para eliminar');
            }

            const deletedProduct = data[productIndex];
            data.splice(productIndex, 1);
            this.saveStorageData(data);

            return {
                success: true,
                data: deletedProduct,
                message: '🗑️ Joya eliminada exitosamente'
            };

        } catch (error) {
            console.error('❌ Error al eliminar producto:', error);
            return {
                success: false,
                data: null,
                error: error.message,
                message: 'Error al eliminar la joya: ' + error.message
            };
        }
    }

    /**
     * Valida los datos de un producto
     * @param {Object} productData - Datos a validar
     * @returns {Object} Resultado de la validación
     */
    validateProductData(productData) {
        const config = window.APP_CONFIG.validation;
        
        // Verificar campos requeridos
        const requiredFields = ['nombre', 'tipo', 'material', 'precio', 'stock', 'descripcion'];
        for (const field of requiredFields) {
            if (!productData[field] || productData[field].toString().trim() === '') {
                return {
                    isValid: false,
                    message: `El campo ${field} es requerido`
                };
            }
        }

        // Validar longitud del nombre
        if (productData.nombre.length < config.minNameLength || productData.nombre.length > config.maxNameLength) {
            return {
                isValid: false,
                message: `El nombre debe tener entre ${config.minNameLength} y ${config.maxNameLength} caracteres`
            };
        }

        // Validar tipo
        const tiposValidos = window.APP_CONFIG.joyas.tipos;
        if (!tiposValidos.includes(productData.tipo)) {
            return {
                isValid: false,
                message: `El tipo de joya debe ser uno de: ${tiposValidos.join(', ')}`
            };
        }

        // Validar material
        if (productData.material.length < 2) {
            return {
                isValid: false,
                message: 'El material debe tener al menos 2 caracteres'
            };
        }

        // Validar precio
        const precioNum = parseFloat(productData.precio);
        if (isNaN(precioNum) || precioNum <= 0) {
            return {
                isValid: false,
                message: 'El precio debe ser un número mayor a 0'
            };
        }

        // Validar stock
        const stockNum = parseInt(productData.stock);
        if (isNaN(stockNum) || stockNum < 0) {
            return {
                isValid: false,
                message: 'El stock debe ser un número igual o mayor a 0'
            };
        }

        // Validar descripción
        if (productData.descripcion.length < config.minDescriptionLength) {
            return {
                isValid: false,
                message: `La descripción debe tener al menos ${config.minDescriptionLength} caracteres`
            };
        }

        return {
            isValid: true,
            message: 'Datos válidos'
        };
    }

    /**
     * Muestra una notificación al usuario
     * @param {string} message - Mensaje a mostrar
     * @param {string} type - Tipo de notificación (success, error, info)
     */
    showNotification(message, type = 'info') {
        // Esta función será implementada en el archivo principal de la aplicación
        if (typeof window.showNotification === 'function') {
            window.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
}

// Crear instancia global de la conexión
if (typeof window !== 'undefined') {
    window.supabaseConnection = new SupabaseConnection();
}