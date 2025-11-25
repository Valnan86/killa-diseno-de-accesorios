// Configuración de Supabase - KILLA Joyas Personalizadas
// IMPORTANTE: Reemplaza estos valores con los de tu proyecto Supabase

const SUPABASE_CONFIG = {
    url: 'https://pfpxjeebtnjgvpvpnjaw.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBmcHhqZWVidG5qZ3ZwdnBuamF3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2MzIwNDQsImV4cCI6MjA3OTIwODA0NH0.nvZRuenTyKHtO6yHUguREMp4cV3B1fV2HnmugaP6J7g',
    
    // Configuración adicional
    options: {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true
        },
        realtime: {
            params: {
                eventsPerSecond: 2
            }
        }
    }
};

// Configuración de la tabla de productos
const TABLE_CONFIG = {
    tableName: 'productos', // Nombre de la tabla en Supabase
    
    // Campos de la tabla
    fields: {
        id: 'id',
        nombre: 'nombre',
        tipo: 'tipo',
        material: 'material',
        precio: 'precio',
        stock: 'stock',
        descripcion: 'descripcion',
        personalizacion: 'personalizacion',
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    }
};

// Configuración de la aplicación KILLA
const APP_CONFIG = {
    // Información de la tienda
    store: {
        name: 'KILLA',
        tagline: 'Joyas Personalizadas',
        description: 'Tienda de joyas exclusivas: Collares, Manillas, Aretes y Accesorios personalizados'
    },
    
    // Configuración de notificaciones
    notifications: {
        duration: 5000, // Duración en milisegundos
        showSuccess: true,
        showErrors: true,
        showInfo: true
    },
    
    // Configuración de la tabla
    table: {
        itemsPerPage: 10,
        enableSearch: true,
        enableSort: true
    },
    
    // Validaciones
    validation: {
        minNameLength: 3,
        maxNameLength: 150,
        minDescriptionLength: 10,
        pricePattern: /^\d+(\.\d{1,2})?$/,
        stockPattern: /^\d+$/
    },
    
    // Tipos de joyas disponibles
    joyas: {
        tipos: ['Collar', 'Manilla', 'Arete', 'Accesorio'],
        materialesComunes: [
            'Oro 24K', 'Oro 18K', 'Oro 14K', 'Oro Rosado',
            'Plata 925', 'Plata 950',
            'Acero Inoxidable',
            'Diamante', 'Perla', 'Rubí', 'Zafiro',
            'Cuarzo', 'Amatista'
        ]
    }
};

// Exportar configuraciones para uso global
if (typeof window !== 'undefined') {
    window.SUPABASE_CONFIG = SUPABASE_CONFIG;
    window.TABLE_CONFIG = TABLE_CONFIG;
    window.APP_CONFIG = APP_CONFIG;
}