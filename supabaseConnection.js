/**
 * Módulo de conexión y operaciones con Supabase
 * KILLA Joyas Personalizadas - Proporciona funciones CRUD para productos
 */

class SupabaseConnection {
    constructor() {
        this.supabase = null;
        this.isInitialized = false;
        this.initializeConnection();
    }

    /**
     * Inicializa la conexión con Supabase
     */
    initializeConnection() {
        try {
            // Verificar que las configuraciones estén disponibles
            if (!window.SUPABASE_CONFIG || !window.SUPABASE_CONFIG.url || !window.SUPABASE_CONFIG.key) {
                throw new Error('Configuración de Supabase no encontrada. Verifica config.js');
            }

            // Crear cliente Supabase
            this.supabase = supabase.createClient(
                window.SUPABASE_CONFIG.url,
                window.SUPABASE_CONFIG.key,
                window.SUPABASE_CONFIG.options || {}
            );

            this.isInitialized = true;
            console.log('✅ Conexión con Supabase inicializada correctamente');
            
            // Verificar conexión
            this.testConnection();
            
        } catch (error) {
            console.error('❌ Error al inicializar Supabase:', error);
            this.showNotification('Error de conexión: ' + error.message, 'error');
        }
    }

    /**
     * Prueba la conexión con Supabase
     */
    async testConnection() {
        try {
            const { data, error } = await this.supabase
                .from(window.TABLE_CONFIG.tableName)
                .select('count', { count: 'exact', head: true });
            
            if (error) {
                throw error;
            }
            
            console.log('✅ Conexión con la base de datos verificada');
        } catch (error) {
            console.error('❌ Error al verificar conexión:', error);
        }
    }

    /**
     * Obtiene todos los productos de la base de datos
     * @returns {Promise<Object>} Resultado de la consulta
     */
    async getAllProducts() {
        try {
            if (!this.isInitialized) {
                throw new Error('Conexión no inicializada');
            }

            const { data, error, count } = await this.supabase
                .from(window.TABLE_CONFIG.tableName)
                .select('*', { count: 'exact' })
                .order('created_at', { ascending: false });

            if (error) {
                throw error;
            }

            return {
                success: true,
                data: data || [],
                count: count,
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
                throw new Error('Conexión no inicializada');
            }

            const { data, error } = await this.supabase
                .from(window.TABLE_CONFIG.tableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error) {
                throw error;
            }

            return {
                success: true,
                data: data,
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
                throw new Error('Conexión no inicializada');
            }

            const { data, error } = await this.supabase
                .from(window.TABLE_CONFIG.tableName)
                .select('*')
                .or(`nombre.ilike.%${searchTerm}%,tipo.ilike.%${searchTerm}%,material.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%`)
                .order('created_at', { ascending: false });

            if (error) {
                throw error;
            }

            return {
                success: true,
                data: data || [],
                message: `Se encontraron ${data?.length || 0} resultados`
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
                throw new Error('Conexión no inicializada');
            }

            // Validar datos antes de enviar
            const validationResult = this.validateProductData(productData);
            if (!validationResult.isValid) {
                throw new Error(validationResult.message);
            }

            // Preparar datos para inserción
            const dataToInsert = {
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

            const { data, error } = await this.supabase
                .from(window.TABLE_CONFIG.tableName)
                .insert([dataToInsert])
                .select();

            if (error) {
                throw error;
            }

            return {
                success: true,
                data: data[0],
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
                throw new Error('Conexión no inicializada');
            }

            // Validar datos antes de enviar
            const validationResult = this.validateProductData(productData);
            if (!validationResult.isValid) {
                throw new Error(validationResult.message);
            }

            // Preparar datos para actualización
            const dataToUpdate = {
                nombre: productData.nombre.trim(),
                tipo: productData.tipo.trim(),
                material: productData.material.trim(),
                precio: parseFloat(productData.precio),
                stock: parseInt(productData.stock),
                descripcion: productData.descripcion.trim(),
                personalizacion: productData.personalizacion?.trim() || null,
                updated_at: new Date().toISOString()
            };

            const { data, error } = await this.supabase
                .from(window.TABLE_CONFIG.tableName)
                .update(dataToUpdate)
                .eq('id', id)
                .select();

            if (error) {
                throw error;
            }

            if (!data || data.length === 0) {
                throw new Error('No se encontró el producto para actualizar');
            }

            return {
                success: true,
                data: data[0],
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
                throw new Error('Conexión no inicializada');
            }

            const { data, error } = await this.supabase
                .from(window.TABLE_CONFIG.tableName)
                .delete()
                .eq('id', id)
                .select();

            if (error) {
                throw error;
            }

            if (!data || data.length === 0) {
                throw new Error('No se encontró el producto para eliminar');
            }

            return {
                success: true,
                data: data[0],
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