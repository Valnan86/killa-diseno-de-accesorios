-- ====================================
-- SCRIPTS DE CREACIÓN DE BASE DE DATOS CON TRANSACCIONES
-- Sistema de Catálogo de Joyas KILLA - Versión Robusta
-- Supabase PostgreSQL con Rollback Automático
-- ====================================

-- INICIO DE TRANSACCIÓN PRINCIPAL
BEGIN;

-- ====================================
-- FUNCIÓN DE LOGGING Y MANEJO DE ERRORES
-- ====================================
CREATE OR REPLACE FUNCTION log_setup_progress(step_name TEXT, status TEXT DEFAULT 'SUCCESS')
RETURNS void AS $$
BEGIN
    IF status = 'SUCCESS' THEN
        RAISE NOTICE '✅ %: Completado exitosamente', step_name;
    ELSIF status = 'ERROR' THEN
        RAISE NOTICE '❌ %: Error detectado', step_name;
    ELSIF status = 'START' THEN
        RAISE NOTICE '🔄 %: Iniciando...', step_name;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- ====================================
-- PASO 1: CREACIÓN DE TABLA PRINCIPAL DE JOYAS
-- ====================================

-- Crear savepoint fuera del bloque DO
SAVEPOINT tabla_productos;

DO $$
BEGIN
    PERFORM log_setup_progress('Creación de tabla principal de joyas', 'START');
    
    -- Eliminar tabla si existe (opcional)
    -- DROP TABLE IF EXISTS productos CASCADE;
    
    CREATE TABLE productos (
        -- ID primario auto-incremental
        id BIGSERIAL PRIMARY KEY,
        
        -- Información del producto
        nombre VARCHAR(150) NOT NULL CHECK (LENGTH(TRIM(nombre)) >= 3),
        tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('Collar', 'Manilla', 'Arete', 'Accesorio')),
        material VARCHAR(100) NOT NULL CHECK (LENGTH(TRIM(material)) >= 2),
        
        -- Información comercial
        precio DECIMAL(10, 2) NOT NULL CHECK (precio > 0),
        stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
        
        -- Información detallada
        descripcion TEXT NOT NULL CHECK (LENGTH(TRIM(descripcion)) >= 10),
        personalizacion TEXT,
        
        -- Campos de auditoría
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    
    -- Agregar comentarios
    COMMENT ON TABLE productos IS 'Tabla para almacenar el catálogo de joyas KILLA';
    COMMENT ON COLUMN productos.id IS 'Identificador único auto-incremental';
    COMMENT ON COLUMN productos.nombre IS 'Nombre del producto (mínimo 3 caracteres)';
    COMMENT ON COLUMN productos.tipo IS 'Tipo de joya: Collar, Manilla, Arete, Accesorio';
    COMMENT ON COLUMN productos.material IS 'Material de la joya (Oro, Plata, etc)';
    COMMENT ON COLUMN productos.precio IS 'Precio en Bolivianos (mayor a 0)';
    COMMENT ON COLUMN productos.stock IS 'Cantidad disponible en inventario';
    COMMENT ON COLUMN productos.descripcion IS 'Descripción detallada de la joya (mínimo 10 caracteres)';
    COMMENT ON COLUMN productos.personalizacion IS 'Opciones disponibles de personalización';
    COMMENT ON COLUMN productos.created_at IS 'Fecha y hora de creación del registro';
    COMMENT ON COLUMN productos.updated_at IS 'Fecha y hora de última actualización';
    
    PERFORM log_setup_progress('Creación de tabla principal de joyas');
    
EXCEPTION
    WHEN OTHERS THEN
        PERFORM log_setup_progress('Creación de tabla principal de joyas', 'ERROR');
        RAISE EXCEPTION 'Error al crear tabla productos: %', SQLERRM;
END $$;

-- ====================================
-- PASO 2: CREACIÓN DE ÍNDICES
-- ====================================

-- Crear savepoint fuera del bloque DO
SAVEPOINT indices_productos;

DO $$
BEGIN
    PERFORM log_setup_progress('Creación de índices', 'START');
    
    -- Índices para mejorar rendimiento
    CREATE INDEX idx_productos_nombre ON productos(nombre);
    CREATE INDEX idx_productos_tipo ON productos(tipo);
    CREATE INDEX idx_productos_material ON productos(material);
    CREATE INDEX idx_productos_precio ON productos(precio);
    CREATE INDEX idx_productos_stock ON productos(stock);
    CREATE INDEX idx_productos_created_at ON productos(created_at DESC);
    CREATE INDEX idx_productos_fulltext ON productos USING GIN (
        to_tsvector('spanish', nombre || ' ' || descripcion || ' ' || material)
    );
    
    PERFORM log_setup_progress('Creación de índices');
    
EXCEPTION
    WHEN OTHERS THEN
        PERFORM log_setup_progress('Creación de índices', 'ERROR');
        RAISE EXCEPTION 'Error al crear índices: %', SQLERRM;
END $$;

-- ====================================
-- PASO 3: FUNCIONES Y TRIGGERS
-- ====================================

-- Crear savepoint fuera del bloque DO
SAVEPOINT funciones_triggers;

DO $$
BEGIN
    PERFORM log_setup_progress('Creación de funciones y triggers', 'START');
    
    -- Función para actualizar updated_at
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $func$
    BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
    END;
    $func$ LANGUAGE plpgsql;
    
    -- Trigger para auto-actualizar updated_at
    CREATE TRIGGER trigger_update_productos_updated_at
        BEFORE UPDATE ON productos
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    
    -- Función para validar stock mínimo
    CREATE OR REPLACE FUNCTION validate_stock(stock_amount INTEGER)
    RETURNS BOOLEAN AS $func$
    BEGIN
        RETURN stock_amount >= 0;
    END;
    $func$ LANGUAGE plpgsql;
    
    -- Función para validar precio
    CREATE OR REPLACE FUNCTION validate_price(price_amount DECIMAL)
    RETURNS BOOLEAN AS $func$
    BEGIN
        RETURN price_amount > 0;
    END;
    $func$ LANGUAGE plpgsql;
    
    PERFORM log_setup_progress('Creación de funciones y triggers');
    
EXCEPTION
    WHEN OTHERS THEN
        PERFORM log_setup_progress('Creación de funciones y triggers', 'ERROR');
        RAISE EXCEPTION 'Error al crear funciones y triggers: %', SQLERRM;
END $$;

-- ====================================
-- PASO 4: VISTAS
-- ====================================

-- Crear savepoint fuera del bloque DO
SAVEPOINT vistas_productos;

DO $$
BEGIN
    PERFORM log_setup_progress('Creación de vistas', 'START');
    
    -- Vista para productos disponibles
    CREATE OR REPLACE VIEW productos_disponibles AS
    SELECT 
        id,
        nombre,
        tipo,
        material,
        precio,
        stock,
        descripcion,
        personalizacion,
        created_at,
        updated_at
    FROM productos
    WHERE stock > 0
    ORDER BY created_at DESC;
    
    -- Vista para estadísticas de catálogo
    CREATE OR REPLACE VIEW productos_stats AS
    SELECT 
        COUNT(*) AS total_productos,
        COUNT(*) FILTER (WHERE stock > 0) AS productos_disponibles,
        COUNT(*) FILTER (WHERE stock = 0) AS productos_agotados,
        COUNT(DISTINCT tipo) AS tipos_unicos,
        ROUND(AVG(precio)::numeric, 2) AS precio_promedio,
        MIN(precio) AS precio_minimo,
        MAX(precio) AS precio_maximo,
        SUM(stock) AS stock_total
    FROM productos;
    
    -- Vista para productos por tipo
    CREATE OR REPLACE VIEW productos_por_tipo AS
    SELECT 
        tipo,
        COUNT(*) AS cantidad,
        ROUND(AVG(precio)::numeric, 2) AS precio_promedio,
        COUNT(*) FILTER (WHERE stock > 0) AS en_stock,
        COUNT(*) FILTER (WHERE stock = 0) AS agotados
    FROM productos
    GROUP BY tipo
    ORDER BY cantidad DESC;
    
    PERFORM log_setup_progress('Creación de vistas');
    
EXCEPTION
    WHEN OTHERS THEN
        PERFORM log_setup_progress('Creación de vistas', 'ERROR');
        RAISE EXCEPTION 'Error al crear vistas: %', SQLERRM;
END $$;

-- ====================================
-- PASO 5: FUNCIONES ÚTILES PARA BÚSQUEDA
-- ====================================

-- Crear savepoint fuera del bloque DO
SAVEPOINT funciones_utiles;

DO $$
BEGIN
    PERFORM log_setup_progress('Creación de funciones útiles', 'START');
    
    -- Función para buscar productos por término
    CREATE OR REPLACE FUNCTION search_productos(search_term TEXT)
    RETURNS TABLE (
        id BIGINT,
        nombre VARCHAR,
        tipo VARCHAR,
        material VARCHAR,
        precio DECIMAL,
        stock INTEGER,
        descripcion TEXT,
        personalizacion TEXT,
        created_at TIMESTAMP WITH TIME ZONE,
        updated_at TIMESTAMP WITH TIME ZONE
    ) AS $func$
    BEGIN
        RETURN QUERY
        SELECT p.id, p.nombre, p.tipo, p.material, p.precio, p.stock, 
               p.descripcion, p.personalizacion, p.created_at, p.updated_at
        FROM productos p
        WHERE 
            p.nombre ILIKE '%' || search_term || '%' OR
            p.tipo ILIKE '%' || search_term || '%' OR
            p.material ILIKE '%' || search_term || '%' OR
            p.descripcion ILIKE '%' || search_term || '%' OR
            to_tsvector('spanish', p.nombre || ' ' || p.descripcion) @@ plainto_tsquery('spanish', search_term)
        ORDER BY p.created_at DESC;
    END;
    $func$ LANGUAGE plpgsql;
    
    -- Función para obtener productos por tipo
    CREATE OR REPLACE FUNCTION get_productos_by_type(type_name VARCHAR)
    RETURNS TABLE (
        id BIGINT,
        nombre VARCHAR,
        material VARCHAR,
        precio DECIMAL,
        stock INTEGER,
        descripcion TEXT
    ) AS $func$
    BEGIN
        RETURN QUERY
        SELECT p.id, p.nombre, p.material, p.precio, p.stock, p.descripcion
        FROM productos p
        WHERE p.tipo = type_name
        ORDER BY p.nombre;
    END;
    $func$ LANGUAGE plpgsql;
    
    -- Función para obtener productos en rango de precio
    CREATE OR REPLACE FUNCTION get_productos_by_price(min_price DECIMAL, max_price DECIMAL)
    RETURNS TABLE (
        id BIGINT,
        nombre VARCHAR,
        tipo VARCHAR,
        precio DECIMAL,
        stock INTEGER
    ) AS $func$
    BEGIN
        RETURN QUERY
        SELECT p.id, p.nombre, p.tipo, p.precio, p.stock
        FROM productos p
        WHERE p.precio BETWEEN min_price AND max_price
        ORDER BY p.precio;
    END;
    $func$ LANGUAGE plpgsql;
    
    PERFORM log_setup_progress('Creación de funciones útiles');
    
EXCEPTION
    WHEN OTHERS THEN
        PERFORM log_setup_progress('Creación de funciones útiles', 'ERROR');
        RAISE EXCEPTION 'Error al crear funciones útiles: %', SQLERRM;
END $$;

-- ====================================
-- PASO 6: SISTEMA DE AUDITORÍA
-- ====================================

-- Crear savepoint fuera del bloque DO
SAVEPOINT sistema_auditoria;

DO $$
BEGIN
    PERFORM log_setup_progress('Creación del sistema de auditoría', 'START');
    
    -- Crear tabla de auditoría
    CREATE TABLE productos_audit (
        audit_id BIGSERIAL PRIMARY KEY,
        producto_id BIGINT,
        operation_type VARCHAR(10) NOT NULL, -- INSERT, UPDATE, DELETE
        old_data JSONB,
        new_data JSONB,
        changed_by TEXT DEFAULT current_user,
        changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    
    -- Índices para la tabla de auditoría
    CREATE INDEX idx_productos_audit_producto_id ON productos_audit(producto_id);
    CREATE INDEX idx_productos_audit_operation ON productos_audit(operation_type);
    CREATE INDEX idx_productos_audit_changed_at ON productos_audit(changed_at DESC);
    
    -- Función de auditoría
    CREATE OR REPLACE FUNCTION productos_audit_trigger()
    RETURNS TRIGGER AS $func$
    BEGIN
        IF TG_OP = 'DELETE' THEN
            INSERT INTO productos_audit (producto_id, operation_type, old_data)
            VALUES (OLD.id, 'DELETE', to_jsonb(OLD));
            RETURN OLD;
        ELSIF TG_OP = 'UPDATE' THEN
            INSERT INTO productos_audit (producto_id, operation_type, old_data, new_data)
            VALUES (NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW));
            RETURN NEW;
        ELSIF TG_OP = 'INSERT' THEN
            INSERT INTO productos_audit (producto_id, operation_type, new_data)
            VALUES (NEW.id, 'INSERT', to_jsonb(NEW));
            RETURN NEW;
        END IF;
        RETURN NULL;
    END;
    $func$ LANGUAGE plpgsql;
    
    -- Trigger de auditoría
    CREATE TRIGGER trigger_productos_audit
        AFTER INSERT OR UPDATE OR DELETE ON productos
        FOR EACH ROW EXECUTE FUNCTION productos_audit_trigger();
    
    PERFORM log_setup_progress('Creación del sistema de auditoría');
    
EXCEPTION
    WHEN OTHERS THEN
        PERFORM log_setup_progress('Creación del sistema de auditoría', 'ERROR');
        RAISE EXCEPTION 'Error al crear sistema de auditoría: %', SQLERRM;
END $$;

-- ====================================
-- PASO 7: DATOS DE PRUEBA (OPCIONAL)
-- ====================================

-- Crear savepoint fuera del bloque DO
SAVEPOINT datos_prueba;

DO $$
BEGIN
    PERFORM log_setup_progress('Inserción de datos de prueba', 'START');
    
    -- Insertar algunos datos de ejemplo
    INSERT INTO productos (nombre, tipo, material, precio, stock, descripcion, personalizacion) VALUES
        ('Collar de Diamantes Brillantes', 'Collar', 'Oro 18K', 1500.00, 5, 'Elegante collar con diamantes auténticos, perfecto para ocasiones especiales. Cadena ajustable de 40-45cm de largo.', 'Grabado de iniciales disponible'),
        ('Manilla de Plata Pulida', 'Manilla', 'Plata 925', 450.00, 12, 'Manilla moderna en plata pura con acabado espejo. Talla única ajustable, ideal para uso diario.', 'Personalización con gemas de colores'),
        ('Aretes de Perla Natural', 'Arete', 'Oro Blanco', 680.00, 8, 'Hermosos aretes con perlas naturales de agua dulce. Cierre de tuerca para máxima seguridad.', 'Disponible en diferentes tamaños de perla'),
        ('Accesorio Pulsera Personalizada', 'Accesorio', 'Acero Inoxidable', 220.00, 20, 'Pulsera resistente con opción de grabado personalizado. Perfecta como regalo especial.', 'Grabado de nombres, fechas y símbolos personalizados'),
        ('Collar Vintage de Oro Rosa', 'Collar', 'Oro Rosa 14K', 890.00, 3, 'Diseño retro con acabado vintage. Cadena delicada y colgante de forma única. Largo: 42cm.', 'Posibilidad de cambiar longitud de cadena');
    
    PERFORM log_setup_progress('Inserción de datos de prueba');
    
EXCEPTION
    WHEN OTHERS THEN
        PERFORM log_setup_progress('Inserción de datos de prueba', 'ERROR');
        -- No es crítico, continuamos
        RAISE NOTICE 'Advertencia: No se pudieron insertar datos de prueba: %', SQLERRM;
END $$;

-- ====================================
-- PASO 8: VERIFICACIÓN FINAL
-- ====================================
DO $$
DECLARE
    verification_errors TEXT[] := '{}';
    error_count INTEGER := 0;
BEGIN
    PERFORM log_setup_progress('Verificación final del sistema', 'START');
    
    -- Verificar tabla principal
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'productos') THEN
        verification_errors := array_append(verification_errors, 'Tabla productos no existe');
        error_count := error_count + 1;
    END IF;
    
    -- Verificar índices críticos
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'productos' AND indexname = 'idx_productos_nombre') THEN
        verification_errors := array_append(verification_errors, 'Índice de nombre no existe');
        error_count := error_count + 1;
    END IF;
    
    -- Verificar triggers
    IF NOT EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'trigger_update_productos_updated_at') THEN
        verification_errors := array_append(verification_errors, 'Trigger de updated_at no existe');
        error_count := error_count + 1;
    END IF;
    
    -- Verificar funciones
    IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
        verification_errors := array_append(verification_errors, 'Función update_updated_at_column no existe');
        error_count := error_count + 1;
    END IF;
    
    -- Verificar vistas
    IF NOT EXISTS (SELECT 1 FROM information_schema.views WHERE table_name = 'productos_disponibles') THEN
        verification_errors := array_append(verification_errors, 'Vista productos_disponibles no existe');
        error_count := error_count + 1;
    END IF;
    
    -- Verificar tabla de auditoría
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'productos_audit') THEN
        verification_errors := array_append(verification_errors, 'Tabla de auditoría no existe');
        error_count := error_count + 1;
    END IF;
    
    -- Si hay errores, hacer rollback completo
    IF error_count > 0 THEN
        RAISE EXCEPTION E'Verificación fallida. Errores encontrados:\n%', array_to_string(verification_errors, E'\n');
    END IF;
    
    PERFORM log_setup_progress('Verificación final del sistema');
    
EXCEPTION
    WHEN OTHERS THEN
        PERFORM log_setup_progress('Verificación final del sistema', 'ERROR');
        RAISE EXCEPTION 'Error en verificación final: %', SQLERRM;
END $$;

-- ====================================
-- COMMIT DE LA TRANSACCIÓN
-- ====================================
COMMIT;

-- ====================================
-- MENSAJE FINAL DE ÉXITO
-- ====================================
DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '🎉🎉🎉 ¡INSTALACIÓN COMPLETADA EXITOSAMENTE! 🎉🎉🎉';
    RAISE NOTICE '================================================================';
    RAISE NOTICE '';
    RAISE NOTICE '✨ BIENVENIDO A KILLA - JOYAS PERSONALIZADAS ✨';
    RAISE NOTICE '';
    RAISE NOTICE '✅ Tabla principal: productos';
    RAISE NOTICE '✅ Índices de rendimiento: 7 índices creados';
    RAISE NOTICE '✅ Triggers automáticos: updated_at configurado';
    RAISE NOTICE '✅ Funciones de validación: validate_stock, validate_price';
    RAISE NOTICE '✅ Vistas útiles: productos_disponibles, productos_stats, productos_por_tipo';
    RAISE NOTICE '✅ Funciones de búsqueda: search_productos, get_productos_by_type, get_productos_by_price';
    RAISE NOTICE '✅ Sistema de auditoría: productos_audit configurado';
    RAISE NOTICE '✅ Datos de prueba: 5 joyas registradas';
    RAISE NOTICE '';
    RAISE NOTICE '📋 PRÓXIMOS PASOS:';
    RAISE NOTICE '1. Configurar credenciales en config.js';
    RAISE NOTICE '2. Adaptar las funciones de Supabase en supabaseConnection.js';
    RAISE NOTICE '3. Verificar la conexión con la base de datos';
    RAISE NOTICE '4. Probar la aplicación web en un servidor local';
    RAISE NOTICE '';
    RAISE NOTICE '🌐 Para probar localmente: python -m http.server 8000';
    RAISE NOTICE '';
    RAISE NOTICE '¡Tu catálogo de joyas KILLA está listo para usar! �';
    RAISE NOTICE '';
END $$;